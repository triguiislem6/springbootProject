import { useState, useEffect } from "react";
import { Plus, Search, Trash2, Calendar } from "lucide-react";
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
import {
  Inscription as BackendInscription,
  Student,
  SessionPedagogique,
} from "@/lib/types";
import { getCurrentUser, type UserRole } from "@/lib/auth";

type Enrollment = {
  id: number;
  studentId: number;
  sessionId: number;
  enrollmentDate: string;
  student?: Student;
  session?: SessionPedagogique;
};

function mapBackendToFrontend(inscription: BackendInscription): Enrollment {
  return {
    id: inscription.id,
    studentId: inscription.etudiant?.id || 0,
    sessionId: inscription.session?.id || 0,
    enrollmentDate:
      inscription.dateInscription || new Date().toISOString().split("T")[0],
  };
}

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<SessionPedagogique[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalItems, setTotalItems] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    studentId: "",
    sessionId: "",
  });

  useEffect(() => {
    loadUserRole();
    fetchData(currentPage);
  }, [currentPage]);

  const loadUserRole = async () => {
    const user = await getCurrentUser();
    setUserRole(user?.role || null);
  };

  const canModify = userRole === "ADMINISTRATEUR" || userRole === "FORMATEUR";

  const fetchData = async (page: number) => {
    try {
      setLoading(true);
      const [inscriptionsPage, studentsData, sessionsData] = await Promise.all([
        api.enrollments.getPage(page - 1, pageSize),
        api.students.getAll(),
        api.sessionsPedagogiques.getAll(),
      ]);

      const mappedEnrollments =
        inscriptionsPage.content.map(mapBackendToFrontend);
      setEnrollments(mappedEnrollments);
      setTotalItems(inscriptionsPage.totalElements);
      setStudents(studentsData);
      setSessions(sessionsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des inscriptions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStudent = (studentId: number) =>
    students.find((s) => s.id === studentId);
  const getSession = (sessionId: number) =>
    sessions.find((s) => s.id === sessionId);

  const enrichedEnrollments = enrollments.map((enrollment) => ({
    ...enrollment,
    student: getStudent(enrollment.studentId),
    session: getSession(enrollment.sessionId),
  }));

  const filteredEnrollments = enrichedEnrollments.filter(
    (enrollment) =>
      enrollment.student?.prenom
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      enrollment.student?.nom
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      enrollment.student?.email
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      enrollment.session?.libelle
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      enrollment.session?.cours?.titre
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * pageSize;
  const endIndex = startIndex + enrollments.length;

  const handleSubmit = async () => {
    try {
      const enrollmentData = {
        etudiantId: Number(formData.studentId),
        sessionPedagogiqueId: Number(formData.sessionId),
        dateInscription: new Date().toISOString().split("T")[0],
      };

      await api.enrollments.create(enrollmentData);

      const student = getStudent(Number(formData.studentId));
      const session = getSession(Number(formData.sessionId));

      toast({
        title: "Inscription réussie",
        description: `${student?.prenom} ${student?.nom} a été inscrit à ${session?.libelle || session?.cours?.titre}.`,
      });

      setIsDialogOpen(false);
      setFormData({ studentId: "", sessionId: "" });
      await fetchData(currentPageSafe);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      toast({
        title: "Erreur",
        description: "Échec de création de l'inscription",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (enrollment: Enrollment) => {
    const student = getStudent(enrollment.studentId);
    const session = getSession(enrollment.sessionId);

    if (
      !confirm(
        `Êtes-vous sûr de vouloir désinscrire ${student?.prenom} ${student?.nom} de ${session?.libelle || session?.cours?.titre} ?`
      )
    ) {
      return;
    }

    try {
      await api.enrollments.delete(enrollment.id);
      toast({
        title: "Inscription annulée",
        description: `${student?.prenom} ${student?.nom} a été désinscrit de ${session?.libelle || session?.cours?.titre}.`,
        variant: "destructive",
      });
      await fetchData(currentPageSafe);
    } catch (error) {
      console.error("Error deleting enrollment:", error);
      toast({
        title: "Erreur",
        description: "Échec de suppression de l'inscription",
        variant: "destructive",
      });
    }
  };

  const columns = [
    {
      key: "student",
      header: "Étudiant",
      render: (enrollment: Enrollment) => {
        const student = enrollment.student;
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
      key: "session",
      header: "Session",
      render: (enrollment: Enrollment) => {
        const session = enrollment.session;
        return (
          <div>
            <p className="font-medium">
              {session?.libelle || session?.cours?.titre}
            </p>
            <p className="text-xs text-muted-foreground">
              {session?.formateur?.nom &&
                `avec ${session.formateur.prenom} ${session.formateur.nom}`}
              {session?.dateDebut &&
                session?.dateFin &&
                ` • ${session.dateDebut} - ${session.dateFin}`}
            </p>
          </div>
        );
      },
    },
    {
      key: "enrollmentDate",
      header: "Date d'Inscription",
      render: (enrollment: Enrollment) => (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="w-4 h-4" />
          {new Date(enrollment.enrollmentDate).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      ),
    },
    {
      key: "status",
      header: "Statut",
      render: () => <Badge variant="success">Actif</Badge>,
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (enrollment: Enrollment) =>
        canModify ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => handleDelete(enrollment)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Inscriptions"
        description="Inscrivez les étudiants aux différents cours"
      >
        {canModify && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Nouvelle Inscription
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  Nouvelle Inscription
                </DialogTitle>
                <DialogDescription>
                  Inscrivez un étudiant à un cours
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="student">Étudiant</Label>
                  <Select
                    value={formData.studentId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, studentId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un étudiant..." />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={String(student.id)}>
                          {student.prenom} {student.nom} ({student.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="session">Session</Label>
                  <Select
                    value={formData.sessionId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, sessionId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une session..." />
                    </SelectTrigger>
                    <SelectContent>
                      {sessions.map((session) => (
                        <SelectItem key={session.id} value={String(session.id)}>
                          {session.libelle} - {session.cours?.titre}
                          {session.formateur &&
                            ` avec ${session.formateur.prenom} ${session.formateur.nom}`}
                          {session.dateDebut && ` (${session.dateDebut})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  disabled={!formData.studentId || !formData.sessionId}
                >
                  Inscrire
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
            placeholder="Rechercher une inscription..."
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
          <p className="text-muted-foreground">
            Chargement des inscriptions...
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <>
          <DataTable
            data={filteredEnrollments}
            columns={columns}
            keyExtractor={(enrollment) => String(enrollment.id)}
            emptyMessage="Aucune inscription trouvée"
          />
          {totalItems > pageSize && (
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <p>
                Affichage de {totalItems === 0 ? 0 : startIndex + 1} à{" "}
                {Math.min(endIndex, totalItems)} sur {totalItems} inscriptions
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
