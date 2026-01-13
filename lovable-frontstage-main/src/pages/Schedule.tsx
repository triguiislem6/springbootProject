import { useEffect, useState } from "react";
import { Plus, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { SessionPedagogique } from "@/lib/types";
import { getCurrentUser, type UserRole } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export default function Schedule() {
  const [sessions, setSessions] = useState<SessionPedagogique[]>([]);
  const [enrolledSessionIds, setEnrolledSessionIds] = useState<number[]>([]);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    return new Date(today.setDate(diff));
  });
  const [formData, setFormData] = useState({
    courseId: "",
    date: "",
    startTime: "",
    endTime: "",
    room: "",
  });

  // Load sessions (and enrollments for students) from backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const user = await getCurrentUser();
        setUserRole(user?.role || null);

        const sessionsData = await api.sessionsPedagogiques.getAll();
        setSessions(sessionsData);

        // For students, mark which sessions they are enrolled in
        if (user?.role === "ETUDIANT") {
          const inscriptions: any[] = await api.enrollments.getAll();
          const mySessionIds = inscriptions
            .filter(
              (inscription) =>
                inscription.etudiant &&
                inscription.etudiant.id === user.userId &&
                inscription.session
            )
            .map((inscription) => inscription.session.id as number);

          setEnrolledSessionIds(mySessionIds);
        }
      } catch (error) {
        console.error("Error loading schedule data:", error);
        toast({
          title: "Erreur",
          description: "Échec du chargement de l'emploi du temps",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getWeekDays = () => {
    return Array.from({ length: 6 }, (_, i) => {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      return date;
    });
  };

  const weekDays = getWeekDays();

  const getSessionsForDay = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return sessions.filter((s) => {
      const start = s.dateDebut;
      const end = s.dateFin || s.dateDebut;
      return dateStr >= start && dateStr <= end;
    });
  };

  const navigateWeek = (direction: "prev" | "next") => {
    setCurrentWeekStart((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
      return newDate;
    });
  };

  const handleSubmit = () => {
    // For now, the planning dialog is visual only and does not persist
    // sessions to the backend. Sessions are managed via the Sessions page.

    toast({
      title: "Séance planifiée (aperçu)",
      description: formData.date
        ? `Séance programmée le ${new Date(formData.date).toLocaleDateString(
            "fr-FR"
          )}.`
        : "Séance programmée.",
    });
    setIsDialogOpen(false);
    setFormData({
      courseId: "",
      date: "",
      startTime: "",
      endTime: "",
      room: "",
    });
  };

  const formatWeekRange = () => {
    const start = weekDays[0];
    const end = weekDays[5];
    return `${start.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} - ${end.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}`;
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Emploi du Temps"
          description="Planifiez et consultez les séances de cours"
        />
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">
            Chargement de l'emploi du temps...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Emploi du Temps"
        description="Planifiez et consultez les séances de cours"
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Planifier Séance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">
                Nouvelle Séance
              </DialogTitle>
              <DialogDescription>
                Planifiez une nouvelle séance de cours
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="course">Cours</Label>
                <Select
                  value={formData.courseId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, courseId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un cours..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sessions
                      .map((session) => session.cours)
                      .filter(Boolean)
                      .reduce(
                        (unique, cours) => {
                          return unique.some((c) => c.id === cours.id)
                            ? unique
                            : [...unique, cours];
                        },
                        [] as NonNullable<(typeof sessions)[number]["cours"]>[]
                      ) // unique courses
                      .map((cours) => (
                        <SelectItem key={cours.id} value={String(cours.id)}>
                          {cours.titre}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="startTime">Heure début</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="endTime">Heure fin</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) =>
                      setFormData({ ...formData, endTime: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="room">Salle</Label>
                <Input
                  id="room"
                  value={formData.room}
                  onChange={(e) =>
                    setFormData({ ...formData, room: e.target.value })
                  }
                  placeholder="Salle A1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={
                  !formData.courseId ||
                  !formData.date ||
                  !formData.startTime ||
                  !formData.endTime ||
                  !formData.room
                }
              >
                Planifier
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Week Navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateWeek("prev")}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            {formatWeekRange()}
          </h2>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateWeek("next")}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            setCurrentWeekStart(() => {
              const today = new Date();
              const dayOfWeek = today.getDay();
              const diff =
                today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
              return new Date(today.setDate(diff));
            })
          }
        >
          Aujourd'hui
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        {weekDays.map((day, index) => {
          const daySessions = getSessionsForDay(day);
          const isToday = day.toDateString() === new Date().toDateString();

          return (
            <Card
              key={day.toISOString()}
              className={cn(
                "border-border/50 shadow-soft animate-slide-up",
                isToday && "ring-2 ring-accent"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className={cn(
                  "p-3 text-center border-b border-border/50",
                  isToday ? "bg-accent text-accent-foreground" : "bg-muted/30"
                )}
              >
                <p className="text-sm font-medium">{DAYS[index]}</p>
                <p className="text-2xl font-heading font-bold">
                  {day.getDate()}
                </p>
              </div>
              <CardContent className="p-3 min-h-[200px] space-y-2">
                {daySessions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">
                    Aucune séance
                  </p>
                ) : (
                  daySessions.map((session) => {
                    const course = session.cours;
                    const trainer = session.formateur;
                    const isEnrolled = enrolledSessionIds.includes(session.id);

                    return (
                      <div
                        key={session.id}
                        className="p-2 rounded-lg bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-colors cursor-pointer"
                      >
                        <p className="font-medium text-sm text-foreground line-clamp-2">
                          {session.libelle || course?.titre}
                        </p>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {new Date(session.dateDebut).toLocaleDateString(
                              "fr-FR"
                            )}
                            {session.dateFin &&
                              session.dateFin !== session.dateDebut &&
                              ` - ${new Date(session.dateFin).toLocaleDateString("fr-FR")}`}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {course?.titre || "Cours"}
                          </div>
                        </div>
                        {trainer && (
                          <Badge variant="secondary" className="mt-2 text-xs">
                            {trainer.prenom} {trainer.nom}
                          </Badge>
                        )}
                        {isEnrolled && userRole === "ETUDIANT" && (
                          <Badge variant="accent" className="mt-2 ml-2 text-xs">
                            Inscrit
                          </Badge>
                        )}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
