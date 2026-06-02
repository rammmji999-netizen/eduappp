import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, FileText, Clock, BarChart } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

export default function TestSeries() {
  const [activeTab, setActiveTab] = useState("Active");

  return (
    <div className="flex flex-col gap-6 py-2 pb-20">
      <div className="px-4 mt-2">
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Practice with full length mocks & topic tests</span>
      </div>

      <div className="px-4 sticky top-14 sm:top-16 z-30 bg-[var(--color-background)] pt-2 pb-3">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search tests..." 
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] shadow-sm bg-[var(--color-card)]"
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 h-10 w-10 rounded-xl">
            <Filter className="h-4 w-4 text-gray-600" />
          </Button>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          {["All", "Active", "Completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                activeTab === tab 
                  ? "bg-white text-[var(--color-primary)] shadow-sm" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => {
          const isCompleted = activeTab === "Completed" || (activeTab === "All" && i > 3);
          
          return (
            <Card key={i} className="shadow-sm overflow-hidden hover:border-gray-300 transition-colors">
              <CardContent className="p-0">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider mb-2 bg-blue-50 text-blue-600 border border-blue-100">
                        FULL LENGTH MOCK
                      </span>
                      <h3 className="font-bold text-base leading-tight">Rajasthan CET - Mega Mock Test {i}</h3>
                    </div>
                    <div className="h-10 w-10 shrink-0 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                      <FileText className="h-5 w-5" />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4 text-xs font-medium text-gray-500">
                    <div className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> 150 Qs
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> 180 Mins
                    </div>
                    <div className="flex items-center gap-1">
                      <BarChart className="h-3.5 w-3.5" /> 300 Marks
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 border-t border-[var(--color-border)] p-3 flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-500">
                    {isCompleted ? "Attempted on 12 Jun" : "Free for 24 hours"}
                  </span>
                  <Button asChild size="sm" variant={isCompleted ? "outline" : "default"} className="h-8 rounded-full px-4 text-xs font-bold">
                    <Link to={isCompleted ? `/test-series/${i}/results` : `/test-series/${i}`}>
                      {isCompleted ? "View Result" : "Start Test"}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
