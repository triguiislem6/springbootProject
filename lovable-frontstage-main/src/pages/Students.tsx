import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Student as BackendStudent, Groupe, Specialite } from "@/lib/types";
import { getCurrentUser, type UserRole } from "@/lib/auth";

// Map backend Student to frontend Student type
type Student = {
  id: number;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  birthDate?: string;
  address?: string;
  group: string;
  specialty: string;
  status: "active" | "inactive" | "graduated";
  enrollmentDate: string;
  avatar?: string;
};

function mapBackendToFrontend(backendStudent: BackendStudent): Student {
  return {
    id: backendStudent.id,
    matricule: `STU${backendStudent.id.toString().padStart(4, "0")}`,
    firstName: backendStudent.prenom,
    lastName: backendStudent.nom,
    email: backendStudent.email,
    phone: backendStudent.telephone,
    birthDate: backendStudent.dateNaissance,
    address: backendStudent.adresse,
    group: backendStudent.groupe?.nom || "Non assigné",
    specialty: backendStudent.specialite?.nom || "Non assigné",
    status: "active" as const,
    enrollmentDate:
      backendStudent.dateInscription || new Date().toISOString().split("T")[0],
  };
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [specialites, setSpecialites] = useState<Specialite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalItems, setTotalItems] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    birthDate: "",
    groupeId: "",
    specialiteId: "",
  });

  // Check if user can modify (only ADMINISTRATEUR can create/edit/delete)
  const canModify = userRole === "ADMINISTRATEUR";

  // Fetch students, groupes, and specialites from backend on mount
  useEffect(() => {
    loadUserRole();
    fetchAllData(currentPage);
  }, [currentPage]);

  const loadUserRole = async () => {
    const user = await getCurrentUser();
    if (user) {
      setUserRole(user.role);
    }
  };

  const fetchAllData = async (page: number) => {
    try {
      setLoading(true);
      const [studentsPage, groupesData, specialitesData] = await Promise.all([
        api.students.getPage(page - 1, pageSize),
        api.groupes.getAll(),
        api.specialites.getAll(),
      ]);
      setStudents(studentsPage.content.map(mapBackendToFrontend));
      setTotalItems(studentsPage.totalElements);
      setGroupes(groupesData);
      setSpecialites(specialitesData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch data from server",
        variant: "destructive",
      });
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (page: number) => {
    try {
      setLoading(true);
      const pageResult = await api.students.getPage(page - 1, pageSize);
      setStudents(pageResult.content.map(mapBackendToFrontend));
      setTotalItems(pageResult.totalElements);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch students from server",
        variant: "destructive",
      });
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(
    (student) =>
      student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * pageSize;
  const endIndex = startIndex + students.length;

  const handleOpenDialog = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone || "",
        address: student.address || "",
        birthDate: student.birthDate || "",
        groupeId: "", // Will need to fetch from backend if editing
        specialiteId: "",
      });
    } else {
      setEditingStudent(null);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        birthDate: "",
        groupeId: "",
        specialiteId: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const studentData = {
        nom: formData.lastName,
        prenom: formData.firstName,
        email: formData.email,
        telephone: formData.phone || null,
        adresse: formData.address || null,
        dateNaissance: formData.birthDate || null,
        dateInscription: new Date().toISOString().split("T")[0],
        groupeId: formData.groupeId ? Number(formData.groupeId) : null,
        specialiteId: formData.specialiteId
          ? Number(formData.specialiteId)
          : null,
      };

      if (editingStudent) {
        // Update existing student
        await api.students.update(editingStudent.id, studentData);
        await fetchStudents(currentPageSafe); // Refresh the list
        toast({
          title: "Étudiant modifié",
          description: `${formData.firstName} ${formData.lastName} a été mis à jour.`,
        });
      } else {
        // Create new student
        await api.students.create(studentData);
        await fetchStudents(1); // Refresh from first page to include new student
        toast({
          title: "Étudiant ajouté",
          description: `${formData.firstName} ${formData.lastName} a été inscrit.`,
        });
      }
      setIsDialogOpen(false);
      setEditingStudent(null);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        birthDate: "",
        groupeId: "",
        specialiteId: "",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder l'étudiant",
        variant: "destructive",
      });
      console.error("Error saving student:", error);
    }
  };

  const handleDelete = async (student: Student) => {
    if (
      !confirm(
        `Êtes-vous sûr de vouloir supprimer ${student.firstName} ${student.lastName}?`
      )
    ) {
      return;
    }

    try {
      await api.students.delete(student.id);
      await fetchStudents(); // Refresh the list
      toast({
        title: "Étudiant supprimé",
        description: `${student.firstName} ${student.lastName} a été supprimé.`,
        variant: "destructive",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'étudiant",
        variant: "destructive",
      });
      console.error("Error deleting student:", error);
    }
  };

  const columns = [
    {
      key: "matricule",
      header: "Matricule",
      render: (student: Student) => (
        <span className="font-mono text-sm font-medium text-primary">
          {student.matricule}
        </span>
      ),
    },
    {
      key: "name",
      header: "Nom Complet",
      render: (student: Student) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
            {student.firstName.charAt(0)}
            {student.lastName.charAt(0)}
          </div>
          <span className="font-medium">
            {student.firstName} {student.lastName}
          </span>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (student: Student) => (
        <span className="text-muted-foreground">{student.email}</span>
      ),
    },
    {
      key: "specialty",
      header: "Spécialité",
      render: (student: Student) => (
        <Badge variant="accent">{student.specialty}</Badge>
      ),
    },
    {
      key: "group",
      header: "Groupe",
      render: (student: Student) => (
        <Badge variant="secondary">{student.group}</Badge>
      ),
    },
    {
      key: "enrollmentDate",
      header: "Date d'Inscription",
      render: (student: Student) => (
        <span className="text-muted-foreground">
          {new Date(student.enrollmentDate).toLocaleDateString("fr-FR")}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (student: Student) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Eye className="w-4 h-4 mr-2" />
              Voir détails
            </DropdownMenuItem>
            {canModify && (
              <>
                <DropdownMenuItem onClick={() => handleOpenDialog(student)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDelete(student)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Étudiants"
        description="Gérez les inscriptions et informations des étudiants"
      >
        {canModify && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="w-4 h-4" />
                Ajouter Étudiant
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  {editingStudent ? "Modifier l'Étudiant" : "Nouvel Étudiant"}
                </DialogTitle>
                <DialogDescription>
                  {editingStudent
                    ? "Modifiez les informations de l'étudiant"
                    : "Remplissez les informations pour inscrire un nouvel étudiant"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="firstName">Prénom</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      placeholder="Ahmed"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="lastName">Nom</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      placeholder="Ben Ali"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="ahmed.benali@iit.tn"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Téléphone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+216 XX XXX XXX"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="birthDate">Date de Naissance</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) =>
                        setFormData({ ...formData, birthDate: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Adresse</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Rue, Ville, Code postal"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="groupeId">Groupe</Label>
                    <Select
                      value={formData.groupeId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, groupeId: value })
                      }
                    >
                      <SelectTrigger id="groupeId">
                        <SelectValue placeholder="Sélectionner un groupe" />
                      </SelectTrigger>
                      <SelectContent>
                        {groupes.map((groupe) => (
                          <SelectItem key={groupe.id} value={String(groupe.id)}>
                            {groupe.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="specialiteId">Spécialité</Label>
                    <Select
                      value={formData.specialiteId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, specialiteId: value })
                      }
                    >
                      <SelectTrigger id="specialiteId">
                        <SelectValue placeholder="Sélectionner une spécialité" />
                      </SelectTrigger>
                      <SelectContent>
                        {specialites.map((specialite) => (
                          <SelectItem
                            key={specialite.id}
                            value={String(specialite.id)}
                          >
                            {specialite.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button onClick={handleSubmit}>
                  {editingStudent ? "Enregistrer" : "Inscrire"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un étudiant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="w-4 h-4" />
          Filtres
        </Button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Chargement des étudiants...</p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <>
          <DataTable
            data={filteredStudents}
            columns={columns}
            keyExtractor={(student) => student.id}
            emptyMessage="Aucun étudiant trouvé"
          />
          {totalItems > pageSize && (
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <p>
                Affichage de {totalItems === 0 ? 0 : startIndex + 1} à{" "}
                {Math.min(endIndex, totalItems)} sur {totalItems} étudiants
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
