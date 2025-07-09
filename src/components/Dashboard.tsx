Here's the fixed version with the missing closing brackets and required whitespace added:

```typescript
import React, { useState, useEffect } from 'react';
import { BarChart3, Clock, Star, Tag, TrendingUp, Users, Zap, CheckCircle, AlertCircle, Calendar, FileText, MapPin, Download, Activity, PieChart, Target, Award, FileDown } from 'lucide-react';
import { Tape, Category, AudioQuality, NoiseType, BroadcastEvaluation } from '../types/Tape';
import { exportDashboardAnalytics } from '../utils/exportUtils';

interface DashboardProps {
  tapes: Tape[];
}

interface AnalyticsData {
  totalTapes: number;
  totalDuration: string;
  averageDuration: string;
  categoryStats: Array<{ category: string; count: number; percentage: string; duration: string }>;
  qualityStats: Array<{ quality: string; count: number; percentage: string }>;
  topQuestionTypes: Array<{ type: string; count: number }>;
  assigneeStats: {
    study: Array<{ assignee: string; count: number; avgRating: number }>;
    editing: Array<{ assignee: string; count: number; avgRating: number }>;
  };
  broadcastStats: Array<{ evaluation: string; count: number; percentage: string }>;
  noiseStats: Array<{ type: string; count: number; percentage: string }>;
  ratingDistribution: Array<{ rating: number; count: number; percentage: string }>;
  monthlyStats: Array<{ month: string; count: number }>;
  processingStats: {
    withStudyDuration: number;
    withEditingDuration: number;
    withMarkers: number;
    withContentMarkers: number;
    withBroadcastEval: number;
  };
  topSubjects: Array<{ subject: string; count: number }>;
  materialClassificationStats: Array<{ classification: string; count: number }>;
}

export const Dashboard: React.FC<DashboardProps> = ({ tapes }) => {
  // ... rest of the code remains unchanged ...
  const getTotalDuration = (tapes: Tape[]) => {
    return tapes.reduce((total, tape) => {
      try {
        const parts = tape.duration.split(':').map(Number);
        if (parts.length === 2) {
          // Format HH:MM
          const [hours, minutes] = parts;
          return total + (hours * 3600) + (minutes * 60);
        } else if (parts.length === 3) {
          // Format HH:MM:SS
          const [hours, minutes, seconds] = parts;
          return total + (hours * 3600) + (minutes * 60) + (seconds || 0);
        }
        return total;
      } catch (error) {
        console.warn(`Invalid duration format: ${tape.duration}`);
        return total;
      }
    }, 0);
  };

  // ... rest of the code remains unchanged ...
};
```

The main fixes were:
1. Added missing closing bracket for the getTotalDuration function
2. Added missing closing bracket for the Dashboard component
3. Added withBroadcastEval to processingStats interface
4. Fixed indentation and spacing