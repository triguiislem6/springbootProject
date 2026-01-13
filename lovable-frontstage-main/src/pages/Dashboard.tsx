import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, type DashboardStats } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import {
  mockCourses,
  mockSessions,
  mockTrainers,
  mockStudents,
} from "@/data/mockData";

// Mock chart data (TODO: Replace with real API data)
const enrollmentData = [
  { name: "Sept", value: 12 },
  { name: "Oct", value: 19 },
  { name: "Nov", value: 15 },
  { name: "Déc", value: 22 },
];

const activityData = [
  { name: "Lun", inscriptions: 4, notes: 2 },
  { name: "Mar", inscriptions: 3, notes: 5 },
  { name: "Mer", inscriptions: 6, notes: 3 },
  { name: "Jeu", inscriptions: 2, notes: 8 },
  { name: "Ven", inscriptions: 5, notes: 4 },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await api.dashboard.getStats();
      setStats(data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast({
        title: "Erreur",
        description: "Échec du chargement des statistiques",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Tableau de Bord"
          description="Vue d'ensemble du centre de formation IIT"
        />
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">
            Chargement des statistiques...
          </p>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      title: "Total Étudiants",
      value: stats.totalStudents,
      icon: Users,
      iconClassName: "bg-info/10 text-info",
    },
    {
      title: "Formateurs",
      value: stats.totalTrainers,
      icon: GraduationCap,
      iconClassName: "bg-accent/10 text-accent",
    },
    {
      title: "Cours Actifs",
      value: stats.totalCourses,
      icon: BookOpen,
      iconClassName: "bg-success/10 text-success",
    },
    {
      title: "Inscriptions",
      value: stats.totalEnrollments,
      icon: ClipboardList,
      iconClassName: "bg-warning/10 text-warning",
    },
    {
      title: "Moyenne Générale",
      value: `${stats.averageGrade.toFixed(2)}/20`,
      icon: TrendingUp,
      trend:
        stats.averageGrade >= 12 ? { value: 2, isPositive: true } : undefined,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      title: "Sessions Actives",
      value: stats.activeSessions,
      icon: Calendar,
      iconClassName: "bg-accent/10 text-accent",
    },
  ];

  const gradeDistribution = [
    {
      name: "Excellent (16-20)",
      value: stats.gradeDistribution.excellent,
      color: "hsl(var(--success))",
    },
    {
      name: "Bien (12-16)",
      value: stats.gradeDistribution.good,
      color: "hsl(var(--info))",
    },
    {
      name: "Passable (10-12)",
      value: stats.gradeDistribution.passable,
      color: "hsl(var(--warning))",
    },
    {
      name: "Insuffisant (<10)",
      value: stats.gradeDistribution.insufficient,
      color: "hsl(var(--destructive))",
    },
  ];

  const recentCourses = mockCourses.slice(0, 3);
  const upcomingSessions = mockSessions
    .filter((s) => new Date(s.date) >= new Date())
    .slice(0, 3);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <PageHeader
        title="Tableau de Bord"
        description="Vue d'ensemble du centre de formation IIT"
      >
        <Button variant="outline" onClick={() => navigate("/students")}>
          Voir tous les étudiants
        </Button>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsCards.map((stat, index) => (
          <StatsCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
            iconClassName={stat.iconClassName}
            delay={index * 100}
            className="animate-slide-up"
          />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Enrollments Chart */}
        <Card
          className="lg:col-span-2 border-border/50 shadow-soft animate-slide-up"
          style={{ animationDelay: "200ms" }}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-accent" />
                Inscriptions par Mois
              </CardTitle>
              <Badge variant="success" className="flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                +15%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={enrollmentData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="hsl(var(--accent))"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(var(--accent))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--accent))"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorValue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Grade Distribution */}
        <Card
          className="border-border/50 shadow-soft animate-slide-up"
          style={{ animationDelay: "300ms" }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              Répartition des Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gradeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {gradeDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {gradeDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Courses */}
        <Card
          className="border-border/50 shadow-soft animate-slide-up"
          style={{ animationDelay: "400ms" }}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent" />
                Cours Récents
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/courses")}
              >
                Voir tout
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentCourses.map((course) => {
              const trainer = mockTrainers.find(
                (t) => t.id === course.trainerId
              );
              return (
                <div
                  key={course.id}
                  className="flex items-start justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all duration-200 cursor-pointer group border border-transparent hover:border-border/50"
                >
                  <div className="space-y-1.5">
                    <h4 className="font-semibold text-foreground group-hover:text-accent transition-colors">
                      {course.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Par {trainer?.firstName} {trainer?.lastName}
                    </p>
                    <Badge variant="accent">
                      {course.enrolledStudents?.length || 0} étudiants inscrits
                    </Badge>
                  </div>
                  <Badge variant="secondary" className="font-mono">
                    {course.code}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Activity Chart */}
        <Card
          className="border-border/50 shadow-soft animate-slide-up"
          style={{ animationDelay: "500ms" }}
        >
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              Activité de la Semaine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData} barGap={8}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="inscriptions"
                    fill="hsl(var(--accent))"
                    radius={[4, 4, 0, 0]}
                    name="Inscriptions"
                  />
                  <Bar
                    dataKey="notes"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                    name="Notes saisies"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span className="text-sm text-muted-foreground">
                  Inscriptions
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">
                  Notes saisies
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Students */}
      <Card
        className="border-border/50 shadow-soft animate-slide-up"
        style={{ animationDelay: "600ms" }}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-accent" />
              Étudiants Inscrits Récemment
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/students")}
            >
              Voir tout
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockStudents.slice(0, 6).map((student, index) => (
              <div
                key={student.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all duration-200 cursor-pointer group border border-transparent hover:border-border/50 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-primary-foreground font-semibold shadow-lg group-hover:scale-105 transition-transform">
                  {student.firstName.charAt(0)}
                  {student.lastName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate group-hover:text-accent transition-colors">
                    {student.firstName} {student.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {student.specialty}
                  </p>
                </div>
                <Badge variant="secondary">{student.group}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
