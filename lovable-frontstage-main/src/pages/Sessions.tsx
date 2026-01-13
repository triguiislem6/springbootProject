import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { SessionPedagogique, Course, Trainer } from "@/lib/types";
import { getCurrentUser, type UserRole } from "@/lib/auth";

export default function Sessions() {
  const [sessions, setSessions] = useState<SessionPedagogique[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] =
    useState<SessionPedagogique | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    libelle: "",
    coursId: "",
    formateurId: "",
    dateDebut: "",
    dateFin: "",
    capaciteMax: "",
    statut: "PLANIFIEE",
  });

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

      // Fetch sessions and courses first
      const [sessionsData, coursesData] = await Promise.all([
        api.sessionsPedagogiques.getAll(),
        api.courses.getAll(),
      ]);
      setSessions(sessionsData);
      setCourses(coursesData);

      // Try to fetch trainers, but don't fail if 403 (FORMATEUR doesn't have access)
      try {
        const trainersData = await api.trainers.getAll();
        setTrainers(trainersData);
      } catch (trainerError: unknown) {
        if (
          trainerError instanceof Error &&
          trainerError.message?.includes("403")
        ) {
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

  const handleOpenDialog = (session?: SessionPedagogique) => {
    if (session) {
      setEditingSession(session);
      setFormData({
        libelle: session.libelle,
        // Use nested objects from backend response
        coursId: session.cours?.id ? String(session.cours.id) : "",
        formateurId: session.formateur?.id ? String(session.formateur.id) : "",
        dateDebut: session.dateDebut,
        dateFin: session.dateFin,
        capaciteMax: String(session.capaciteMax || ""),
        statut: session.statut,
      });
    } else {
      setEditingSession(null);
      setFormData({
        libelle: "",
        coursId: "",
        formateurId: "",
        dateDebut: "",
        dateFin: "",
        capaciteMax: "",
        statut: "PLANIFIEE",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (
      !formData.libelle ||
      !formData.coursId ||
      !formData.formateurId ||
      !formData.dateDebut ||
      !formData.dateFin
    ) {
      toast({
        title: "Validation échouée",
        description: "Tous les champs obligatoires doivent être remplis",
        variant: "destructive",
      });
      return;
    }

    try {
      const sessionData = {
        libelle: formData.libelle,
        coursId: Number(formData.coursId),
        formateurId: Number(formData.formateurId),
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        capaciteMax: formData.capaciteMax
          ? Number(formData.capaciteMax)
          : undefined,
        statut: formData.statut,
      };

      if (editingSession) {
        await api.sessionsPedagogiques.update(
          Number(editingSession.id),
          sessionData
        );
        toast({
          title: "Session modifiée",
          description: `${formData.libelle} a été mise à jour.`,
        });
      } else {
        await api.sessionsPedagogiques.create(sessionData);
        toast({
          title: "Session créée",
          description: `${formData.libelle} a été créée avec succès.`,
        });
      }

      setIsDialogOpen(false);
      setFormData({
        libelle: "",
        coursId: "",
        formateurId: "",
        dateDebut: "",
        dateFin: "",
        capaciteMax: "",
        statut: "PLANIFIEE",
      });
      setEditingSession(null);
      await fetchData();
    } catch (error) {
      console.error("Error saving session:", error);
      toast({
        title: "Erreur",
        description: editingSession
          ? "Échec de modification de la session"
          : "Échec de création de la session",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (sessionId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette session ?")) {
      return;
    }

    try {
      await api.sessionsPedagogiques.delete(sessionId);
      toast({
        title: "Session supprimée",
        description: "La session a été supprimée avec succès.",
      });
      await fetchData();
    } catch (error) {
      console.error("Error deleting session:", error);
      toast({
        title: "Erreur",
        description: "Échec de suppression de la session",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Gestion des Sessions"
          description="Planifiez et gérez les sessions pédagogiques"
        />
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Chargement des sessions...</p>
        </div>
      </div>
    );
  }

  const filteredSessions = sessions.filter(
    (session) =>
      session.libelle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.cours?.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.formateur?.nom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (statut: string) => {
    const statusMap: Record<
      string,
      {
        label: string;
        variant: "default" | "success" | "warning" | "destructive";
      }
    > = {
      PLANIFIEE: { label: "Planifiée", variant: "default" },
      EN_COURS: { label: "En cours", variant: "warning" },
      TERMINEE: { label: "Terminée", variant: "success" },
      ANNULEE: { label: "Annulée", variant: "destructive" },
    };
    const status = statusMap[statut] || { label: statut, variant: "default" };
    return <Badge variant={status.variant}>{status.label}</Badge>;
  };

  const columns = [
    {
      key: "libelle",
      header: "Libellé",
      render: (session: SessionPedagogique) => (
        <div>
          <p className="font-medium">{session.libelle}</p>
          <p className="text-xs text-muted-foreground">
            {session.cours?.titre}
          </p>
        </div>
      ),
    },
    {
      key: "formateur",
      header: "Formateur",
      render: (session: SessionPedagogique) => (
        <p className="text-sm">
          {session.formateur?.prenom} {session.formateur?.nom}
        </p>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      render: (session: SessionPedagogique) => (
        <div className="text-sm">
          <p>{session.dateDebut}</p>
          <p className="text-xs text-muted-foreground">au {session.dateFin}</p>
        </div>
      ),
    },
    {
      key: "capaciteMax",
      header: "Capacité",
      render: (session: SessionPedagogique) => (
        <p className="text-sm">{session.capaciteMax || "—"}</p>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      render: (session: SessionPedagogique) => getStatusBadge(session.statut),
    },
    {
      key: "actions",
      header: "Actions",
      render: (session: SessionPedagogique) => (
        <div className="flex items-center gap-2">
          {canModify && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleOpenDialog(session)}
            >
              <Edit className="w-4 h-4" />
            </Button>
          )}
          {canModify && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleDelete(Number(session.id))}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Sessions Pédagogiques"
        description="Créez et planifiez les sessions de formation"
      >
        {canModify && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="w-4 h-4" />
                Nouvelle Session
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  {editingSession ? "Modifier la Session" : "Nouvelle Session"}
                </DialogTitle>
                <DialogDescription>
                  {editingSession
                    ? "Modifiez les informations de la session"
                    : "Créez une nouvelle session pédagogique"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="grid gap-2">
                  <Label htmlFor="libelle">Libellé *</Label>
                  <Input
                    id="libelle"
                    value={formData.libelle}
                    onChange={(e) =>
                      setFormData({ ...formData, libelle: e.target.value })
                    }
                    placeholder="Ex: Session Printemps 2024"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cours">Cours *</Label>
                  <Select
                    value={formData.coursId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, coursId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un cours..." />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={String(course.id)}>
                          {course.titre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="formateur">Formateur *</Label>
                  <Select
                    value={formData.formateurId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, formateurId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un formateur..." />
                    </SelectTrigger>
                    <SelectContent>
                      {trainers.map((trainer) => (
                        <SelectItem key={trainer.id} value={String(trainer.id)}>
                          {trainer.prenom} {trainer.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dateDebut">Date de Début *</Label>
                  <Input
                    id="dateDebut"
                    type="date"
                    value={formData.dateDebut}
                    onChange={(e) =>
                      setFormData({ ...formData, dateDebut: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dateFin">Date de Fin *</Label>
                  <Input
                    id="dateFin"
                    type="date"
                    value={formData.dateFin}
                    onChange={(e) =>
                      setFormData({ ...formData, dateFin: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="capaciteMax">Capacité Maximale</Label>
                  <Input
                    id="capaciteMax"
                    type="number"
                    value={formData.capaciteMax}
                    onChange={(e) =>
                      setFormData({ ...formData, capaciteMax: e.target.value })
                    }
                    placeholder="30"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="statut">Statut *</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(value) =>
                      setFormData({ ...formData, statut: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLANIFIEE">Planifiée</SelectItem>
                      <SelectItem value="EN_COURS">En cours</SelectItem>
                      <SelectItem value="TERMINEE">Terminée</SelectItem>
                      <SelectItem value="ANNULEE">Annulée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setFormData({
                      libelle: "",
                      coursId: "",
                      formateurId: "",
                      dateDebut: "",
                      dateFin: "",
                      capaciteMax: "",
                      statut: "PLANIFIEE",
                    });
                    setEditingSession(null);
                  }}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={
                    !formData.libelle ||
                    !formData.coursId ||
                    !formData.formateurId ||
                    !formData.dateDebut ||
                    !formData.dateFin
                  }
                >
                  {editingSession ? "Modifier" : "Créer"}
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
            placeholder="Rechercher une session..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Chargement des sessions...</p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <DataTable
          data={filteredSessions}
          columns={columns}
          keyExtractor={(session) => String(session.id)}
          emptyMessage="Aucune session trouvée"
        />
      )}
    </div>
  );
}
