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
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Specialty as Specialite } from "@/lib/types";

export default function Specialties() {
  const [specialties, setSpecialties] = useState<Specialite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialite | null>(
    null
  );
  const [formData, setFormData] = useState({
    nom: "",
    description: "",
  });

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      setLoading(true);
      const data = await api.specialites.getAll();
      setSpecialties(data);
    } catch (error) {
      console.error("Error fetching specialties:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des spécialités",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (specialty?: Specialite) => {
    if (specialty) {
      setEditingSpecialty(specialty);
      setFormData({
        nom: specialty.nom,
        description: specialty.description || "",
      });
    } else {
      setEditingSpecialty(null);
      setFormData({ nom: "", description: "" });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.nom.trim()) {
      toast({
        title: "Validation échouée",
        description: "Le nom de la spécialité est requis",
        variant: "destructive",
      });
      return;
    }

    try {
      const specialtyData = {
        nom: formData.nom,
        description: formData.description,
      };

      if (editingSpecialty) {
        await api.specialites.update(
          Number(editingSpecialty.id),
          specialtyData
        );
        toast({
          title: "Spécialité modifiée",
          description: `${formData.nom} a été mise à jour.`,
        });
      } else {
        await api.specialites.create(specialtyData);
        toast({
          title: "Spécialité ajoutée",
          description: `${formData.nom} a été créée avec succès.`,
        });
      }

      setIsDialogOpen(false);
      setFormData({ nom: "", description: "" });
      setEditingSpecialty(null);
      await fetchSpecialties();
    } catch (error) {
      console.error("Error saving specialty:", error);
      toast({
        title: "Erreur",
        description: editingSpecialty
          ? "Échec de modification de la spécialité"
          : "Échec de création de la spécialité",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (specialtyId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette spécialité ?")) {
      return;
    }

    try {
      await api.specialites.delete(specialtyId);
      toast({
        title: "Spécialité supprimée",
        description: "La spécialité a été supprimée avec succès.",
      });
      await fetchSpecialties();
    } catch (error) {
      console.error("Error deleting specialty:", error);
      toast({
        title: "Erreur",
        description: "Échec de suppression de la spécialité",
        variant: "destructive",
      });
    }
  };

  const filteredSpecialties = specialties.filter((specialty) =>
    specialty.nom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: "nom",
      header: "Nom de la Spécialité",
      render: (specialty: Specialite) => (
        <div>
          <p className="font-medium">{specialty.nom}</p>
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (specialty: Specialite) => (
        <p className="text-sm text-muted-foreground">
          {specialty.description || "Aucune description"}
        </p>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (specialty: Specialite) => (
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleOpenDialog(specialty)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleDelete(Number(specialty.id))}
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Gestion des Spécialités"
        description="Créez et gérez les spécialités de formation"
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              Nouvelle Spécialité
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">
                {editingSpecialty
                  ? "Modifier la Spécialité"
                  : "Nouvelle Spécialité"}
              </DialogTitle>
              <DialogDescription>
                {editingSpecialty
                  ? "Modifiez les informations de la spécialité"
                  : "Créez une nouvelle spécialité de formation"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nom">Nom de la Spécialité *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) =>
                    setFormData({ ...formData, nom: e.target.value })
                  }
                  placeholder="Ex: Informatique, Gestion, Marketing..."
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Description de la spécialité..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setFormData({ nom: "", description: "" });
                  setEditingSpecialty(null);
                }}
              >
                Annuler
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.nom.trim()}>
                {editingSpecialty ? "Modifier" : "Créer"}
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
            placeholder="Rechercher une spécialité..."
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
          <p className="text-muted-foreground">Chargement des spécialités...</p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <DataTable
          data={filteredSpecialties}
          columns={columns}
          keyExtractor={(specialty) => String(specialty.id)}
          emptyMessage="Aucune spécialité trouvée"
        />
      )}
    </div>
  );
}
