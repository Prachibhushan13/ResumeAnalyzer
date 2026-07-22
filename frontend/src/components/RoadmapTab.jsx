import React from "react";
import { Compass, Award, TrendingUp, Coins, Clock, BookOpen, ArrowRight } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

export default function RoadmapTab({ careerRoadmap }) {
  if (!careerRoadmap) return null;

  const { steps, salaryInsights } = careerRoadmap;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Upper Grid: Overview & Salary */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Salary Insights */}
        <Card className="riq-card md:col-span-1">
          <CardContent className="p-6 flex flex-col justify-between h-full">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-emerald-500" />
                Salary Insights
              </h3>
              
              <div className="py-4 text-center">
                <span className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  {salaryInsights?.estimatedRange || "N/A"}
                </span>
                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Estimated Annual Range</p>
              </div>
            </div>

            <div className="border-t pt-4 border-slate-500/10" style={{ borderColor: "var(--glass-border-subtle)" }}>
              <span className="text-[11px] font-semibold text-slate-400 leading-relaxed block">
                Based on target role expectations, listed responsibilities, and technical requirements.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* High-value Skills */}
        <Card className="riq-card md:col-span-2">
          <CardContent className="p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-cyan-500" />
              High-Multiplier Skills
            </h3>
            
            <p className="text-xs leading-relaxed text-slate-400 mb-4">
              Adding these high-demand skills to your resume can significantly increase interview conversion rates and salary negotiations for this role.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {salaryInsights?.topValuedSkills?.map((skill, i) => (
                <div 
                  key={i} 
                  className="rounded-xl border px-3 py-2 flex items-center gap-2 bg-indigo-500/5 text-xs font-semibold text-indigo-400 hover:scale-102 hover:bg-indigo-500/10 transition-all cursor-default"
                  style={{ borderColor: "var(--glass-border)" }}
                >
                  <Award className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Career Roadmap Timeline */}
      <Card className="riq-card">
        <CardContent className="p-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-indigo-500" />
            Skill Gap Up-skilling Roadmap
          </h3>

          <div className="relative border-l-2 border-slate-200/10 dark:border-slate-800/80 ml-4 md:ml-6 space-y-6">
            {steps?.map((step, idx) => (
              <div key={idx} className="relative pl-7 md:pl-9 pb-2">
                {/* Step indicator circle */}
                <div 
                  className="absolute -left-2.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold text-white shadow-lg"
                  style={{ 
                    background: "linear-gradient(135deg, #6366f1, #22d3ee)",
                    borderColor: "var(--app-bg)"
                  }}
                >
                  {step.stepNumber || idx + 1}
                </div>

                <div className="grid md:grid-cols-3 gap-4 items-start">
                  {/* Left part: Title & Timeline */}
                  <div className="md:col-span-2">
                    <h4 className="text-sm font-bold text-slate-100" style={{ color: "var(--text-primary)" }}>{step.goal}</h4>
                    
                    {/* Resource boxes */}
                    <div className="mt-3 flex flex-wrap gap-2 items-center">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 shrink-0 flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> Study:
                      </span>
                      {step.recommendedResources?.map((res, i) => (
                        <span 
                          key={i} 
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-500/10 border border-slate-400/20 text-slate-300 hover:text-white transition-colors"
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right part: Duration */}
                  <div className="md:col-span-1 flex items-center gap-2 text-xs font-semibold text-slate-400 md:justify-end md:text-right mt-1 md:mt-0">
                    <Clock className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span>{step.timeEstimate || "Ongoing"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
