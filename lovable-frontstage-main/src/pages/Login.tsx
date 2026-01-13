import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  User,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { signInWithBackend, signUpWithBackend, UserRole } from "@/lib/auth";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSignUpDialog, setShowSignUpDialog] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Sign Up State
  const [signUpData, setSignUpData] = useState({
    email: "",
    password: "",
    nom: "",
    prenom: "",
    telephone: "",
    adresse: "",
    role: "ETUDIANT" as UserRole,
    dateNaissance: "",
    specialite: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log("Starting login process...");
      const user = await signInWithBackend(formData.email, formData.password);
      console.log("Login successful, user:", user);

      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${user.nom} ${user.prenom}`,
      });

      // Small delay to ensure localStorage is updated
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Redirect based on role
      console.log("Navigating based on role:", user.role);
      if (user.role === "ADMINISTRATEUR") {
        console.log("Navigating to /dashboard");
        navigate("/dashboard", { replace: true });
      } else if (user.role === "FORMATEUR") {
        console.log("Navigating to /courses");
        navigate("/courses", { replace: true });
      } else {
        console.log("Navigating to /schedule");
        navigate("/schedule", { replace: true });
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Erreur de connexion",
        description: error.message || "Email ou mot de passe incorrect",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const user = await signUpWithBackend(
        signUpData.email,
        signUpData.password,
        signUpData.nom,
        signUpData.prenom,
        signUpData.telephone,
        signUpData.adresse,
        signUpData.role,
        signUpData.dateNaissance || undefined,
        signUpData.specialite || undefined
      );

      toast({
        title: "Inscription réussie",
        description: `Bienvenue ${user.nom} ${user.prenom} !`,
      });

      setShowSignUpDialog(false);

      // Redirect based on role
      if (user.role === "ADMINISTRATEUR") {
        navigate("/dashboard");
      } else if (user.role === "FORMATEUR") {
        navigate("/courses");
      } else {
        navigate("/schedule");
      }
    } catch (error: any) {
      toast({
        title: "Erreur d'inscription",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-hero relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAzMHYySDI0di0yaDEyek0zNiAyNnYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
          <div className="absolute top-1/4 -left-20 w-80 h-80 bg-accent/20 rounded-full blur-3xl animate-pulse" />
          <div
            className="absolute bottom-1/4 -right-20 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12 text-primary-foreground">
          <div className="w-24 h-24 rounded-2xl bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center mb-8 shadow-glow animate-fade-in border border-primary-foreground/20">
            <GraduationCap className="w-12 h-12" />
          </div>
          <h1
            className="font-heading text-5xl font-bold text-center mb-4 animate-fade-in"
            style={{ animationDelay: "100ms" }}
          >
            IIT Centre de Formation
          </h1>
          <p
            className="text-xl text-primary-foreground/80 text-center max-w-md mb-12 animate-fade-in"
            style={{ animationDelay: "200ms" }}
          >
            Plateforme de gestion académique pour l'Institut International de
            Technologie
          </p>
          <div
            className="grid grid-cols-3 gap-12 animate-fade-in"
            style={{ animationDelay: "300ms" }}
          >
            <div className="text-center">
              <p className="text-4xl font-heading font-bold">500+</p>
              <p className="text-sm text-primary-foreground/70 mt-1">
                Étudiants
              </p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-heading font-bold">50+</p>
              <p className="text-sm text-primary-foreground/70 mt-1">Cours</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-heading font-bold">30+</p>
              <p className="text-sm text-primary-foreground/70 mt-1">
                Formateurs
              </p>
            </div>
          </div>

          {/* Testimonial */}
          <div
            className="mt-16 max-w-md text-center animate-fade-in"
            style={{ animationDelay: "400ms" }}
          >
            <p className="text-primary-foreground/80 italic text-lg">
              "Une plateforme moderne qui a transformé notre gestion académique"
            </p>
            <p className="text-primary-foreground/60 mt-3 text-sm">
              — Dr. Mohamed Zayani, Directeur Pédagogique
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex flex-col items-center mb-8 animate-fade-in">
            <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center mb-4 shadow-glow">
              <GraduationCap className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-foreground">
              IIT Centre
            </h1>
          </div>

          <Card className="border-border/50 shadow-2xl animate-slide-up">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="font-heading text-2xl text-center">
                Bienvenue
              </CardTitle>
              <CardDescription className="text-center">
                Connectez-vous pour accéder à votre espace
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Adresse Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre.email@iit.tn"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="pl-10 h-12"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="pl-10 pr-10 h-12"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-border w-4 h-4 text-accent focus:ring-accent"
                    />
                    <span className="text-muted-foreground">
                      Se souvenir de moi
                    </span>
                  </label>
                  <a
                    href="#"
                    className="text-accent hover:text-accent/80 font-medium transition-colors"
                  >
                    Mot de passe oublié ?
                  </a>
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connexion en cours...
                    </>
                  ) : (
                    "Se connecter"
                  )}
                </Button>
              </form>

              <div className="mt-8 pt-6 border-t border-border/50">
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Comptes de démonstration
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setFormData({
                        email: "admin@iit.tn",
                        password: "admin123",
                      })
                    }
                    className="text-xs h-10 flex-col gap-0.5"
                  >
                    <span className="font-semibold">Admin</span>
                    <span className="text-muted-foreground text-[10px]">
                      Accès complet
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setFormData({
                        email: "formateur@iit.tn",
                        password: "formateur123",
                      })
                    }
                    className="text-xs h-10 flex-col gap-0.5"
                  >
                    <span className="font-semibold">Formateur</span>
                    <span className="text-muted-foreground text-[10px]">
                      Cours & Notes
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setFormData({
                        email: "etudiant@iit.tn",
                        password: "etudiant123",
                      })
                    }
                    className="text-xs h-10 flex-col gap-0.5"
                  >
                    <span className="font-semibold">Étudiant</span>
                    <span className="text-muted-foreground text-[10px]">
                      Consultation
                    </span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sign Up Dialog */}
          <Dialog open={showSignUpDialog} onOpenChange={setShowSignUpDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full mt-4">
                <UserPlus className="w-4 h-4 mr-2" />
                Créer un nouveau compte
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Créer un compte</DialogTitle>
                <DialogDescription>
                  Inscrivez-vous pour accéder à la plateforme
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSignUp} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-role">Type de compte</Label>
                  <Select
                    value={signUpData.role}
                    onValueChange={(value: UserRole) =>
                      setSignUpData({ ...signUpData, role: value })
                    }
                    disabled={isLoading}
                  >
                    <SelectTrigger id="signup-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ETUDIANT">Étudiant</SelectItem>
                      <SelectItem value="FORMATEUR">Formateur</SelectItem>
                      <SelectItem value="ADMINISTRATEUR">
                        Administrateur
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-nom">Nom</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-nom"
                        type="text"
                        placeholder="Dupont"
                        value={signUpData.nom}
                        onChange={(e) =>
                          setSignUpData({ ...signUpData, nom: e.target.value })
                        }
                        className="pl-10"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-prenom">Prénom</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-prenom"
                        type="text"
                        placeholder="Jean"
                        value={signUpData.prenom}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            prenom: e.target.value,
                          })
                        }
                        className="pl-10"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="nom@exemple.com"
                      value={signUpData.email}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, email: e.target.value })
                      }
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="••••••••"
                      value={signUpData.password}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          password: e.target.value,
                        })
                      }
                      className="pl-10"
                      required
                      minLength={6}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-telephone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-telephone"
                      type="tel"
                      placeholder="71234567"
                      value={signUpData.telephone}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          telephone: e.target.value,
                        })
                      }
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-adresse">Adresse</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-adresse"
                      type="text"
                      placeholder="Tunis, Tunisia"
                      value={signUpData.adresse}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          adresse: e.target.value,
                        })
                      }
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {signUpData.role === "ETUDIANT" && (
                  <div className="space-y-2">
                    <Label htmlFor="signup-dateNaissance">
                      Date de naissance
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-dateNaissance"
                        type="date"
                        value={signUpData.dateNaissance}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            dateNaissance: e.target.value,
                          })
                        }
                        className="pl-10"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                )}

                {signUpData.role === "FORMATEUR" && (
                  <div className="space-y-2">
                    <Label htmlFor="signup-specialite">Spécialité</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-specialite"
                        type="text"
                        placeholder="Java & Spring"
                        value={signUpData.specialite}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            specialite: e.target.value,
                          })
                        }
                        className="pl-10"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Inscription...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      S'inscrire
                    </>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <p className="text-center text-sm text-muted-foreground mt-8">
            © 2024 IIT - Institut International de Technologie
          </p>
        </div>
      </div>
    </div>
  );
}
