import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Mail,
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
import { api } from "@/lib/api";
import { Trainer as BackendTrainer } from "@/lib/types";
import { toast } from "@/hooks/use-toast";

type Trainer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  specialty: string;
  hireDate?: string;
  status: "active" | "inactive";
  avatar?: string;
};

function mapBackendToFrontend(trainer: BackendTrainer): Trainer {
  return {
    id: trainer.id,
    firstName: trainer.prenom,
    lastName: trainer.nom,
    email: trainer.email,
    phone: trainer.telephone,
    address: trainer.adresse,
    specialty: trainer.specialite || "General",
    hireDate: trainer.dateEmbauche,
    status: "active" as const,
  };
}

export default function Trainers() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    specialty: "",
  });

  useEffect(() => {
    fetchTrainers();
  }, []);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const data = await api.trainers.getAll();
      const mappedTrainers = data.map(mapBackendToFrontend);
      setTrainers(mappedTrainers);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les formateurs",
        variant: "destructive",
      });
      console.error("Error fetching trainers:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrainers = trainers.filter(
    (trainer) =>
      trainer.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trainer.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trainer.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trainer.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCourseCount = (trainerId: number) => {
    // TODO: Implement course count from backend
    return 0;
  };

  const handleOpenDialog = (trainer?: Trainer) => {
    if (trainer) {
      setEditingTrainer(trainer);
      setFormData({
        firstName: trainer.firstName,
        lastName: trainer.lastName,
        email: trainer.email,
        phone: trainer.phone || "",
        address: trainer.address || "",
        specialty: trainer.specialty,
      });
    } else {
      setEditingTrainer(null);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        specialty: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingTrainer) {
        await api.trainers.update(editingTrainer.id, {
          nom: formData.lastName,
          prenom: formData.firstName,
          email: formData.email,
          telephone: formData.phone,
          adresse: formData.address,
          specialite: formData.specialty,
        });
        await fetchTrainers();
        toast({
          title: "Formateur modifié",
          description: `${formData.firstName} ${formData.lastName} a été mis à jour.`,
        });
      } else {
        await api.trainers.create({
          nom: formData.lastName,
          prenom: formData.firstName,
          email: formData.email,
          telephone: formData.phone,
          adresse: formData.address,
          specialite: formData.specialty,
        });
        await fetchTrainers();
        toast({
          title: "Formateur ajouté",
          description: `${formData.firstName} ${formData.lastName} a été ajouté.`,
        });
      }
      setIsDialogOpen(false);
      setEditingTrainer(null);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        specialty: "",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le formateur",
        variant: "destructive",
      });
      console.error("Error saving trainer:", error);
    }
  };

  const handleDelete = async (trainer: Trainer) => {
    if (
      !confirm(
        `Êtes-vous sûr de vouloir supprimer ${trainer.firstName} ${trainer.lastName}?`
      )
    ) {
      return;
    }

    try {
      await api.trainers.delete(trainer.id);
      await fetchTrainers();
      toast({
        title: "Formateur supprimé",
        description: `${trainer.firstName} ${trainer.lastName} a été supprimé.`,
        variant: "destructive",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le formateur",
        variant: "destructive",
      });
      console.error("Error deleting trainer:", error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Gestion des Formateurs"
          description="Gérez les informations des formateurs"
        />
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Chargement des formateurs...</p>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: "name",
      header: "Formateur",
      render: (trainer: Trainer) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold">
            {trainer.firstName.charAt(0)}
            {trainer.lastName.charAt(0)}
          </div>
          <div>
            <p className="font-medium">
              {trainer.firstName} {trainer.lastName}
            </p>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {trainer.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "specialty",
      header: "Spécialité",
      render: (trainer: Trainer) => (
        <Badge variant="accent">{trainer.specialty}</Badge>
      ),
    },
    {
      key: "courses",
      header: "Cours Assignés",
      render: (trainer: Trainer) => {
        const count = getCourseCount(trainer.id);
        return (
          <Badge variant={count > 0 ? "success" : "secondary"}>
            {count} cours
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (trainer: Trainer) => (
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
            <DropdownMenuItem onClick={() => handleOpenDialog(trainer)}>
              <Edit className="w-4 h-4 mr-2" />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(trainer)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Formateurs"
        description="Gérez les formateurs et leurs affectations"
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              Ajouter Formateur
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">
                {editingTrainer ? "Modifier le Formateur" : "Nouveau Formateur"}
              </DialogTitle>
              <DialogDescription>
                {editingTrainer
                  ? "Modifiez les informations du formateur"
                  : "Remplissez les informations pour ajouter un formateur"}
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
                    placeholder="Mohamed"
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
                    placeholder="Zayani"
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
                  placeholder="mohamed.zayani@iit.tn"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+216 12 345 678"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="123 Rue Example, Tunis"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="specialty">Spécialité</Label>
                <Input
                  id="specialty"
                  value={formData.specialty}
                  onChange={(e) =>
                    setFormData({ ...formData, specialty: e.target.value })
                  }
                  placeholder="Spring Framework"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleSubmit}>
                {editingTrainer ? "Enregistrer" : "Ajouter"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un formateur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        data={filteredTrainers}
        columns={columns}
        keyExtractor={(trainer) => trainer.id}
        emptyMessage="Aucun formateur trouvé"
      />
    </div>
  );
}
