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
import { Group as Groupe } from "@/lib/types";

export default function Groups() {
  const [groups, setGroups] = useState<Groupe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Groupe | null>(null);
  const [formData, setFormData] = useState({
    nom: "",
    description: "",
  });

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const data = await api.groupes.getAll();
      setGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des groupes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (group?: Groupe) => {
    if (group) {
      setEditingGroup(group);
      setFormData({
        nom: group.nom,
        description: group.description || "",
      });
    } else {
      setEditingGroup(null);
      setFormData({ nom: "", description: "" });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.nom.trim()) {
      toast({
        title: "Validation échouée",
        description: "Le nom du groupe est requis",
        variant: "destructive",
      });
      return;
    }

    try {
      const groupData = {
        nom: formData.nom,
        description: formData.description,
      };

      if (editingGroup) {
        await api.groupes.update(Number(editingGroup.id), groupData);
        toast({
          title: "Groupe modifié",
          description: `${formData.nom} a été mis à jour.`,
        });
      } else {
        await api.groupes.create(groupData);
        toast({
          title: "Groupe ajouté",
          description: `${formData.nom} a été créé avec succès.`,
        });
      }

      setIsDialogOpen(false);
      setFormData({ nom: "", description: "" });
      setEditingGroup(null);
      await fetchGroups();
    } catch (error) {
      console.error("Error saving group:", error);
      toast({
        title: "Erreur",
        description: editingGroup
          ? "Échec de modification du groupe"
          : "Échec de création du groupe",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (groupId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce groupe ?")) {
      return;
    }

    try {
      await api.groupes.delete(groupId);
      toast({
        title: "Groupe supprimé",
        description: "Le groupe a été supprimé avec succès.",
      });
      await fetchGroups();
    } catch (error) {
      console.error("Error deleting group:", error);
      toast({
        title: "Erreur",
        description: "Échec de suppression du groupe",
        variant: "destructive",
      });
    }
  };

  const filteredGroups = groups.filter((group) =>
    group.nom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: "nom",
      header: "Nom du Groupe",
      render: (group: Groupe) => (
        <div>
          <p className="font-medium">{group.nom}</p>
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (group: Groupe) => (
        <p className="text-sm text-muted-foreground">
          {group.description || "Aucune description"}
        </p>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (group: Groupe) => (
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleOpenDialog(group)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleDelete(Number(group.id))}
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
        title="Gestion des Groupes"
        description="Créez et gérez les groupes d'étudiants"
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              Nouveau Groupe
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading">
                {editingGroup ? "Modifier le Groupe" : "Nouveau Groupe"}
              </DialogTitle>
              <DialogDescription>
                {editingGroup
                  ? "Modifiez les informations du groupe"
                  : "Créez un nouveau groupe d'étudiants"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nom">Nom du Groupe *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) =>
                    setFormData({ ...formData, nom: e.target.value })
                  }
                  placeholder="Ex: Groupe A, Promotion 2024..."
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
                  placeholder="Description du groupe..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setFormData({ nom: "", description: "" });
                  setEditingGroup(null);
                }}
              >
                Annuler
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.nom.trim()}>
                {editingGroup ? "Modifier" : "Créer"}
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
            placeholder="Rechercher un groupe..."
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
          <p className="text-muted-foreground">Chargement des groupes...</p>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <DataTable
          data={filteredGroups}
          columns={columns}
          keyExtractor={(group) => String(group.id)}
          emptyMessage="Aucun groupe trouvé"
        />
      )}
    </div>
  );
}
