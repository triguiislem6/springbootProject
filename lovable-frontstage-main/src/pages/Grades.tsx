import { useState, useEffect } from "react";
import { Plus, Search, Edit2, Save, X } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Note, Enrollment } from "@/lib/types";
import { getCurrentUser, type UserRole } from "@/lib/auth";

export default function Grades() {
  const [grades, setGrades] = useState<Note[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalItems, setTotalItems] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    inscriptionId: "",
    value: "",
  });

  const canModify = userRole === "ADMINISTRATEUR" || userRole === "FORMATEUR";

  useEffect(() => {
    const load = async (page: number) => {
      try {
        setLoading(true);
        const user = await getCurrentUser();
        const role = user?.role || null;
        setUserRole(role);

        if (!user || !role) {
          setGrades([]);
          setEnrollments([]);
          setTotalItems(0);
          return;
        }

        if (role === "ADMINISTRATEUR" || role === "FORMATEUR") {
          const [gradesPage, enrollmentsData] = await Promise.all([
            api.grades.getPage(page - 1, pageSize),
            api.enrollments.getAll(),
          ]);

          setGrades(gradesPage.content);
          setTotalItems(gradesPage.totalElements);
          setEnrollments(enrollmentsData);
        } else if (role === "ETUDIANT") {
          const gradesPage = await api.grades.getPage(page - 1, pageSize);
          setGrades(gradesPage.content);
          setTotalItems(gradesPage.totalElements);
          setEnrollments([]);
        } else {
          setGrades([]);
          setEnrollments([]);
          setTotalItems(0);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Erreur",
          description: "Échec du chargement des notes",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    load(currentPage);
  }, [currentPage]);

  const refreshData = async () => {
    try {
      setLoading(true);
      // Re-use the same logic as initial load but based on role
      const user = await getCurrentUser();
      const role = user?.role || null;
      setUserRole(role);

      if (!user || !role) {
        setGrades([]);
        setEnrollments([]);
        setTotalItems(0);
        return;
      }

      if (role === "ADMINISTRATEUR" || role === "FORMATEUR") {
        const [gradesPage, enrollmentsData] = await Promise.all([
          api.grades.getPage(currentPage - 1, pageSize),
          api.enrollments.getAll(),
        ]);

        setGrades(gradesPage.content);
        setTotalItems(gradesPage.totalElements);
        setEnrollments(enrollmentsData);
      } else if (role === "ETUDIANT") {
        const gradesPage = await api.grades.getPage(currentPage - 1, pageSize);
        setGrades(gradesPage.content);
        setTotalItems(gradesPage.totalElements);
        setEnrollments([]);
      } else {
        setGrades([]);
        setEnrollments([]);
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des notes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getEnrollment = (inscriptionId: number) =>
    enrollments.find((e) => Number(e.id) === inscriptionId);

  const filteredGrades = searchQuery.trim()
    ? grades.filter(
        (grade) =>
          grade.inscription?.etudiant?.prenom
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          grade.inscription?.etudiant?.nom
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          grade.inscription?.session?.cours?.titre
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      )
    : grades;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const handleSubmit = async () => {
    const value = Number.parseFloat(formData.value);
    if (Number.isNaN(value) || value < 0 || value > 20) {
      toast({
        title: "Note invalide",
        description: "La note doit être comprise entre 0 et 20.",
        variant: "destructive",
      });
      return;
    }

    try {
      const gradeData = {
        inscriptionId: Number(formData.inscriptionId),
        valeur: value,
      };

      await api.grades.create(gradeData);

      const enrollment = getEnrollment(Number(formData.inscriptionId));
      toast({
        title: "Note ajoutée",
        description: `Note de ${value}/20 attribuée à ${enrollment?.etudiant?.prenom} ${enrollment?.etudiant?.nom}.`,
      });

      setIsDialogOpen(false);
      setFormData({ inscriptionId: "", value: "" });
      await refreshData();
    } catch (error) {
      console.error("Error creating grade:", error);
      toast({
        title: "Erreur",
        description: "Échec de création de la note",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (grade: Note) => {
    setEditingId(grade.id);
    setEditValue(String(grade.valeur));
  };

  const handleSaveEdit = async (gradeId: number) => {
    const value = Number.parseFloat(editValue);
    if (Number.isNaN(value) || value < 0 || value > 20) {
      toast({
        title: "Note invalide",
        description: "La note doit être comprise entre 0 et 20.",
        variant: "destructive",
      });
      return;
    }

    try {
      await api.grades.update(gradeId, { valeur: value });
      toast({
        title: "Note modifiée",
        description: `Note mise à jour: ${value}/20`,
      });
      setEditingId(null);
      setEditValue("");
      await refreshData();
    } catch (error) {
      console.error("Error updating grade:", error);
      toast({
        title: "Erreur",
        description: "Échec de modification de la note",
        variant: "destructive",
      });
    }
  };

  const getGradeColor = (value: number) => {
    if (value >= 16) return "success";
    if (value >= 12) return "info";
    if (value >= 10) return "warning";
    return "destructive";
  };

  const columns = [
    {
      key: "student",
      header: "Étudiant",
      render: (grade: Note) => {
        const student = grade.inscription?.etudiant;
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
              {student?.prenom?.charAt(0)}
              {student?.nom?.charAt(0)}
            </div>
            <div>
              <p className="font-medium">
                {student?.prenom} {student?.nom}
              </p>
              <p className="text-xs text-muted-foreground">{student?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "course",
      header: "Cours",
      render: (grade: Note) => {
        const course = grade.inscription?.session?.cours;
        return (
          <div>
            <p className="font-medium">{course?.titre}</p>
            <p className="text-xs text-muted-foreground">
              {course?.description}
            </p>
          </div>
        );
      },
    },
    {
      key: "value",
      header: "Note",
      render: (grade: Note) => {
        const isEditing = editingId === grade.id;

        if (isEditing) {
          return (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="0"
                max="20"
                step="0.5"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-20 h-8"
              />
              <span className="text-muted-foreground">/20</span>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-success"
                onClick={() => handleSaveEdit(grade.id)}
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => setEditingId(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-3">
            <Badge
              variant={getGradeColor(grade.valeur)}
              className="text-sm font-semibold px-3 py-1"
            >
              {grade.valeur}/20
            </Badge>
            {canModify && (
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleEdit(grade)}
              >
                <Edit2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Statut",
      render: (grade: Note) => (
        <Badge variant={grade.valeur >= 10 ? "success" : "destructive"}>
          {grade.valeur >= 10 ? "Admis" : "Ajourné"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Notes"
        description="Saisissez et consultez les notes des étudiants"
      >
        {canModify && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Ajouter Note
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  Nouvelle Note
                </DialogTitle>
                <DialogDescription>
                  Attribuez une note à un étudiant
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="enrollment">Inscription</Label>
                  <Select
                    value={formData.inscriptionId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, inscriptionId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une inscription..." />
                    </SelectTrigger>
                    <SelectContent>
                      {enrollments.map((enrollment) => (
                        <SelectItem
                          key={enrollment.id}
                          value={String(enrollment.id)}
                        >
                          {enrollment.etudiant?.prenom}{" "}
                          {enrollment.etudiant?.nom} -{" "}
                          {enrollment.session?.cours?.titre}
                          {enrollment.session?.libelle &&
                            ` (${enrollment.session.libelle})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="value">Note (/20)</Label>
                  <Input
                    id="value"
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    placeholder="15.5"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.inscriptionId || !formData.value}
                >
                  Enregistrer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Chargement des notes...</p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <>
          <DataTable
            data={filteredGrades}
            columns={columns}
            keyExtractor={(grade) => String(grade.id)}
            emptyMessage="Aucune note trouvée"
          />
          {totalItems > pageSize && (
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <p>
                Affichage de {totalItems === 0 ? 0 : startIndex + 1} à{" "}
                {Math.min(endIndex, totalItems)} sur {totalItems} notes
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPageSafe === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPageSafe === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
