"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, Button, Skeleton, Badge } from "@/components/ui";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/hooks";
import { ROUTES, BACKEND_URL } from "@/lib/constants";
import type { HealthResponse } from "@/types";
import {
  CheckCircle,
  XCircle,
  User,
  ArrowRight,
  MessageSquare,
  Database,
  Settings,
  Activity,
  ExternalLink,
  BookOpen,
  Star,
  List,
} from "lucide-react";
import { listCollections, getCollectionInfo } from "@/lib/rag-api";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState(false);
  const [ragStats, setRagStats] = useState<{ collections: number; vectors: number } | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const data = await apiClient.get<HealthResponse>("/health");
        setHealth(data);
        setHealthError(false);
      } catch {
        setHealthError(true);
      } finally {
        setHealthLoading(false);
      }
    };

    checkHealth();
    const loadRagStats = async () => {
      try {
        const data = await listCollections();
        let totalVectors = 0;
        for (const name of data.items) {
          try {
            const info = await getCollectionInfo(name);
            totalVectors += info.total_vectors;
          } catch { /* ignore */ }
        }
        setRagStats({ collections: data.items.length, vectors: totalVectors });
      } catch (err) {
        console.error("Failed to load RAG stats:", err);
        setRagStats({ collections: 0, vectors: 0 });
      }
    };
    loadRagStats();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-12">
      {/* Zen Greeting Section */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 text-brand text-xs font-bold uppercase tracking-widest">
          <Activity className="h-3 w-3" /> System Status: Online
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          {getGreeting()}{user?.email ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          How are you feeling today? Your AI assistant is ready to help you mindfulness journey.
        </p>
      </div>

      {/* Your Practice (Stats Bar) */}
      <Card className="rounded-[2.5rem] border-none bg-card shadow-xl shadow-brand/5 overflow-hidden">
        <CardContent className="p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-8">
            <div className="text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-widest text-brand/50">Your Knowledge</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-brand">
                  {!ragStats ? "..." : ragStats.vectors.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-muted-foreground">Vectors</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">across {ragStats?.collections ?? 0} collections</p>
            </div>
            
            <div className="h-px w-full bg-brand/10 sm:h-12 sm:w-px" />

            <div className="text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-widest text-brand/50">AI Framework</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-2xl font-bold text-foreground">PydanticAI</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Google Gemini Powered</p>
            </div>

            <div className="h-px w-full bg-brand/10 sm:h-12 sm:w-px" />

            <div className="text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-widest text-brand/50">Profile</p>
              <div className="mt-2 flex items-center gap-2 justify-center sm:justify-start">
                <Badge variant="outline" className="rounded-full border-brand/20 text-brand bg-brand/5">
                  {user?.role === "admin" ? "Admin Access" : "User Access"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "Today"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Session (Quick Actions) */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Today&apos;s Sessions</h2>
          <Button variant="ghost" size="sm" className="text-brand hover:text-brand-hover">
            View all <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Link href={ROUTES.CHAT} className="group">
            <Card className="h-full rounded-[2rem] border-none bg-brand text-brand-foreground shadow-lg shadow-brand/20 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="mb-6 rounded-2xl bg-white/20 p-4">
                  <MessageSquare className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-bold">Start Chat</h3>
                <p className="mt-2 text-sm text-white/80">Mindful conversation with AI assistant</p>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 group-hover:bg-white/40">
                  <ArrowRight className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={ROUTES.RAG} className="group">
            <Card className="h-full rounded-[2rem] border-none bg-card shadow-lg shadow-brand/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="mb-6 rounded-2xl bg-brand/10 p-4">
                  <Database className="h-8 w-8 text-brand" />
                </div>
                <h3 className="text-lg font-bold">Knowledge</h3>
                <p className="mt-2 text-sm text-muted-foreground">Manage and search documents</p>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 group-hover:bg-brand/20">
                  <ArrowRight className="h-5 w-5 text-brand" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={ROUTES.PROFILE} className="group">
            <Card className="h-full rounded-[2rem] border-none bg-card shadow-lg shadow-brand/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="mb-6 rounded-2xl bg-brand/10 p-4">
                  <User className="h-8 w-8 text-brand" />
                </div>
                <h3 className="text-lg font-bold">Account</h3>
                <p className="mt-2 text-sm text-muted-foreground">Settings and profile management</p>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 group-hover:bg-brand/20">
                  <ArrowRight className="h-5 w-5 text-brand" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <a href={`${BACKEND_URL}/docs`} target="_blank" rel="noopener noreferrer" className="group">
            <Card className="h-full rounded-[2rem] border-none bg-card shadow-lg shadow-brand/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="mb-6 rounded-2xl bg-brand/10 p-4">
                  <BookOpen className="h-8 w-8 text-brand" />
                </div>
                <h3 className="text-lg font-bold">API Docs</h3>
                <p className="mt-2 text-sm text-muted-foreground">Technical system documentation</p>
                <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 group-hover:bg-brand/20">
                  <ArrowRight className="h-5 w-5 text-brand" />
                </div>
              </CardContent>
            </Card>
          </a>
        </div>
      </div>
    </div>
  );
}
