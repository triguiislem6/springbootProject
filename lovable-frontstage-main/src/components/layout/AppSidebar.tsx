import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  FileText,
  Calendar,
  Settings,
  LogOut,
  ChevronLeft,
  UsersRound,
  Briefcase,
  CalendarDays,
} from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getCurrentUser, signOut, UserRole } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

// Define menu items with their allowed roles
const mainNavItems = [
  {
    title: "Tableau de Bord",
    url: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMINISTRATEUR", "FORMATEUR", "ETUDIANT"] as UserRole[],
  },
  {
    title: "Étudiants",
    url: "/students",
    icon: Users,
    roles: ["ADMINISTRATEUR", "FORMATEUR"] as UserRole[],
  },
  {
    title: "Formateurs",
    url: "/trainers",
    icon: GraduationCap,
    roles: ["ADMINISTRATEUR"] as UserRole[],
  },
  {
    title: "Cours",
    url: "/courses",
    icon: BookOpen,
    roles: ["ADMINISTRATEUR", "FORMATEUR"] as UserRole[],
  },
  {
    title: "Sessions",
    url: "/sessions",
    icon: CalendarDays,
    roles: ["ADMINISTRATEUR", "FORMATEUR"] as UserRole[],
  },
  {
    title: "Inscriptions",
    url: "/enrollments",
    icon: ClipboardList,
    roles: ["ADMINISTRATEUR", "FORMATEUR"] as UserRole[],
  },
  {
    title: "Notes",
    url: "/grades",
    icon: FileText,
    roles: ["ADMINISTRATEUR", "FORMATEUR", "ETUDIANT"] as UserRole[],
  },
  {
    title: "Groupes",
    url: "/groups",
    icon: UsersRound,
    roles: ["ADMINISTRATEUR"] as UserRole[],
  },
  {
    title: "Spécialités",
    url: "/specialties",
    icon: Briefcase,
    roles: ["ADMINISTRATEUR"] as UserRole[],
  },
  {
    title: "Emploi du Temps",
    url: "/schedule",
    icon: Calendar,
    roles: ["ADMINISTRATEUR", "FORMATEUR", "ETUDIANT"] as UserRole[],
  },
];

const settingsNavItems = [
  {
    title: "Paramètres",
    url: "/settings",
    icon: Settings,
    roles: ["ADMINISTRATEUR", "FORMATEUR", "ETUDIANT"] as UserRole[],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const user = await getCurrentUser();
      if (user) {
        setUserRole(user.role);
      }
    };
    loadUser();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Déconnexion réussie",
        description: "À bientôt !",
      });
      navigate("/login");
    } catch (error) {
      console.error("Sign out error:", error);
      toast({
        title: "Erreur",
        description: "Échec de la déconnexion. Veuillez réessayer.",
        variant: "destructive",
      });
    }
  };

  // Filter menu items based on user role
  const filteredMainNavItems = userRole
    ? mainNavItems.filter((item) => item.roles.includes(userRole))
    : [];

  const filteredSettingsNavItems = userRole
    ? settingsNavItems.filter((item) => item.roles.includes(userRole))
    : [];

  return (
    <Sidebar className="border-r-0">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <div
            className={cn(
              "flex items-center gap-3",
              isCollapsed && "justify-center"
            )}
          >
            <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center shadow-glow">
              <GraduationCap className="w-6 h-6 text-sidebar-primary-foreground" />
            </div>
            {!isCollapsed && (
              <div className="animate-fade-in">
                <h1 className="font-heading font-bold text-sidebar-foreground text-lg leading-tight">
                  IIT Centre
                </h1>
                <p className="text-xs text-sidebar-foreground/60">Formation</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8"
          >
            <ChevronLeft
              className={cn(
                "w-4 h-4 transition-transform duration-200",
                isCollapsed && "rotate-180"
              )}
            />
          </Button>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupLabel
            className={cn(
              "text-sidebar-foreground/50 font-medium text-xs uppercase tracking-wider mb-2",
              isCollapsed && "sr-only"
            )}
          >
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMainNavItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-glow"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "w-5 h-5 transition-transform duration-200",
                            !isActive && "group-hover:scale-110"
                          )}
                        />
                        {!isCollapsed && (
                          <span className="font-medium animate-fade-in">
                            {item.title}
                          </span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto pt-4">
          <SidebarGroupLabel
            className={cn(
              "text-sidebar-foreground/50 font-medium text-xs uppercase tracking-wider mb-2",
              isCollapsed && "sr-only"
            )}
          >
            Système
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredSettingsNavItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <item.icon className="w-5 h-5" />
                        {!isCollapsed && (
                          <span className="font-medium">{item.title}</span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className={cn(
            "w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10",
            isCollapsed && "justify-center"
          )}
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span>Déconnexion</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
