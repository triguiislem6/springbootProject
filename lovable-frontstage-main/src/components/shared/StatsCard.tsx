import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  iconClassName?: string;
  delay?: number;
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  className,
  iconClassName,
  delay = 0 
}: StatsCardProps) {
  return (
    <Card 
      className={cn(
        "overflow-hidden border-border/50 hover:shadow-lg transition-all duration-300 hover:border-accent/30 hover:-translate-y-0.5 group",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className="text-3xl font-heading font-bold text-foreground">{value}</p>
            {trend && (
              <div className={cn(
                "flex items-center gap-1.5 text-sm font-medium",
                trend.isPositive ? "text-success" : "text-destructive"
              )}>
                <span className={cn(
                  "inline-flex items-center justify-center w-5 h-5 rounded-full text-xs",
                  trend.isPositive ? "bg-success/10" : "bg-destructive/10"
                )}>
                  {trend.isPositive ? "↑" : "↓"}
                </span>
                <span>{trend.isPositive ? "+" : ""}{trend.value}%</span>
                <span className="text-muted-foreground font-normal">vs mois dernier</span>
              </div>
            )}
          </div>
          <div className={cn(
            "p-3 rounded-xl transition-transform duration-300 group-hover:scale-110",
            iconClassName || "bg-accent/10"
          )}>
            <Icon className={cn("w-6 h-6", iconClassName ? iconClassName.split(' ').find(c => c.startsWith('text-')) : "text-accent")} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
