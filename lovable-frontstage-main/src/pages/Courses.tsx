import { useState, useEffect } from "react";
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { Course as BackendCourse, Trainer } from "@/lib/types";
import { toast } from "@/hooks/use-toast";
import { getCurrentUser, type UserRole } from "@/lib/auth";

type Course = {
  id: number;
  code: string;
  title: string;
  description: string;
  credits?: number;
  capaciteMax?: number;
  duration?: number;
  level?: string;
  price?: number;
  trainerId?: number;
};

function mapBackendToFrontend(course: BackendCourse): Course {
  return {
    id: course.id,
    code: course.code || `C${course.id.toString().padStart(3, "0")}`,
    title: course.titre,
    description: course.description || "",
    credits: course.credits,
    capaciteMax: course.capaciteMax,
    duration: course.duree,
    level: course.niveau,
    price: course.tarif,
  };
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    loadUserRole();
    fetchData();
  }, []);

  const loadUserRole = async () => {
    const user = await getCurrentUser();
    setUserRole(user?.role || null);
  };

  const canModify = userRole === "ADMINISTRATEUR" || userRole === "FORMATEUR";

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch courses first
      const coursesData = await api.courses.getAll();
      const mappedCourses = coursesData.map(mapBackendToFrontend);
      setCourses(mappedCourses);

      // Try to fetch trainers, but don't fail if 403 (FORMATEUR doesn't have access)
      try {
        const trainersData = await api.trainers.getAll();
        setTrainers(trainersData);
      } catch (trainerError: any) {
        if (trainerError.message?.includes("403")) {
          console.log(
            "Access to trainers list restricted - user may not have permission"
          );
          setTrainers([]);
        } else {
          throw trainerError;
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des données",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    await fetchData();
  };

  const [formData, setFormData] = useState({
    code: "",
    title: "",
    description: "",
    credits: "",
    capaciteMax: "",
    duree: "",
    niveau: "",
    tarif: "",
  });

  const filteredCourses = courses.filter(
    (course) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTrainer = (trainerId?: number) => {
    if (!trainerId) return null;
    return trainers.find((t) => t.id === trainerId);
  };

  const handleOpenDialog = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        code: course.code || "",
        title: course.title,
        description: course.description,
        credits: String(course.credits || ""),
        capaciteMax: String(course.capaciteMax || ""),
        duree: String(course.duration || ""),
        niveau: course.level || "",
        tarif: String(course.price || ""),
      });
    } else {
      setEditingCourse(null);
      setFormData({
        code: "",
        title: "",
        description: "",
        credits: "",
        capaciteMax: "",
        duree: "",
        niveau: "",
        tarif: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const courseData = {
        code: formData.code,
        titre: formData.title,
        description: formData.description,
        credits: formData.credits ? Number(formData.credits) : undefined,
        capaciteMax: formData.capaciteMax
          ? Number(formData.capaciteMax)
          : undefined,
        duree: formData.duree ? Number(formData.duree) : undefined,
        niveau: formData.niveau || undefined,
        tarif: formData.tarif ? Number(formData.tarif) : undefined,
      };

      if (editingCourse) {
        await api.courses.update(editingCourse.id, courseData);
        toast({
          title: "Cours modifié",
          description: `${formData.title} a été mis à jour.`,
        });
      } else {
        await api.courses.create(courseData);
        toast({
          title: "Cours créé",
          description: `${formData.title} a été ajouté.`,
        });
      }

      await fetchCourses();
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error saving course:", error);
      toast({
        title: "Erreur",
        description: `Échec ${editingCourse ? "de modification" : "de création"} du cours`,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (course: Course) => {
    if (
      !confirm(
        `Êtes-vous sûr de vouloir supprimer le cours "${course.title}" ?`
      )
    ) {
      return;
    }

    try {
      await api.courses.delete(course.id);
      toast({
        title: "Cours supprimé",
        description: `${course.title} a été supprimé.`,
        variant: "destructive",
      });
      await fetchCourses();
    } catch (error) {
      console.error("Error deleting course:", error);
      toast({
        title: "Erreur",
        description: "Échec de suppression du cours",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Gestion des Cours"
          description="Créez et gérez les cours du centre de formation"
        />
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Chargement des cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Cours"
        description="Créez et gérez les cours du centre de formation"
      >
        {canModify && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="w-4 h-4" />
                Nouveau Cours
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  {editingCourse ? "Modifier le Cours" : "Nouveau Cours"}
                </DialogTitle>
                <DialogDescription>
                  {editingCourse
                    ? "Modifiez les informations du cours"
                    : "Créez un nouveau cours pour le centre de formation"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="code">Code du Cours</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    placeholder="JAVA-101"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="title">Titre du Cours</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Architectures Logicielles - Spring Boot"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Introduction au framework Spring Boot..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="credits">Crédits</Label>
                    <Input
                      id="credits"
                      type="number"
                      value={formData.credits}
                      onChange={(e) =>
                        setFormData({ ...formData, credits: e.target.value })
                      }
                      placeholder="6"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="capaciteMax">Capacité Max</Label>
                    <Input
                      id="capaciteMax"
                      type="number"
                      value={formData.capaciteMax}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          capaciteMax: e.target.value,
                        })
                      }
                      placeholder="30"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="duree">Durée (heures)</Label>
                    <Input
                      id="duree"
                      type="number"
                      value={formData.duree}
                      onChange={(e) =>
                        setFormData({ ...formData, duree: e.target.value })
                      }
                      placeholder="40"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="niveau">Niveau</Label>
                    <Select
                      value={formData.niveau}
                      onValueChange={(value) =>
                        setFormData({ ...formData, niveau: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Débutant">Débutant</SelectItem>
                        <SelectItem value="Intermédiaire">
                          Intermédiaire
                        </SelectItem>
                        <SelectItem value="Avancé">Avancé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tarif">Tarif (€)</Label>
                  <Input
                    id="tarif"
                    type="number"
                    step="0.01"
                    value={formData.tarif}
                    onChange={(e) =>
                      setFormData({ ...formData, tarif: e.target.value })
                    }
                    placeholder="1200.00"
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
                <Button onClick={handleSubmit}>
                  {editingCourse ? "Enregistrer" : "Créer"}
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
            placeholder="Rechercher un cours..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Chargement des cours...</p>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course, index) => {
            return (
              <Card
                key={course.id}
                className="border-border/50 shadow-soft hover:shadow-elevated transition-all duration-300 hover:border-accent/30 animate-slide-up group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <Badge variant="secondary" className="font-mono">
                      {course.code}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" />
                          Voir détails
                        </DropdownMenuItem>
                        {canModify && (
                          <DropdownMenuItem
                            onClick={() => handleOpenDialog(course)}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                        )}
                        {canModify && (
                          <DropdownMenuItem
                            onClick={() => handleDelete(course)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-heading font-semibold text-lg text-foreground mb-2 line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {course.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground space-y-1">
                        {course.duration ? (
                          <div>Durée: {course.duration}h</div>
                        ) : null}
                        {course.level ? (
                          <div>Niveau: {course.level}</div>
                        ) : null}
                      </div>
                      {course.price ? (
                        <Badge
                          variant="accent"
                          className="flex items-center gap-1"
                        >
                          {course.price}€
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {!loading && filteredCourses.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          Aucun cours trouvé
        </div>
      )}
    </div>
  );
}
