import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, Award, Briefcase, FileText, CheckCircle2, Clock } from 'lucide-react';

const mockChartData = [
  { name: 'Jan', score: 40 },
  { name: 'Feb', score: 45 },
  { name: 'Mar', score: 55 },
  { name: 'Apr', score: 62 },
  { name: 'May', score: 75 },
  { name: 'Jun', score: 82 },
];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate network request for dashboard data
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-80 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, Alex!</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here is your career progress overview.</p>
        </div>
        <div className="hidden sm:block text-sm px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full font-medium">
          Target: Full Stack Developer
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
          title="Career Readiness" 
          value="82%" 
          subtitle="+7% from last month"
          icon={<Target className="text-blue-500" size={24} />}
          trend="up"
        />
        <DashboardCard 
          title="Resume Score" 
          value="78/100" 
          subtitle="Needs minor updates"
          icon={<FileText className="text-indigo-500" size={24} />}
        />
        <DashboardCard 
          title="Skill Match" 
          value="65%" 
          subtitle="3 core skills missing"
          icon={<Award className="text-orange-500" size={24} />}
        />
        <DashboardCard 
          title="Active Applications" 
          value="4" 
          subtitle="1 Interview scheduled"
          icon={<Briefcase className="text-green-500" size={24} />}
        />
      </div>

      {/* Charts & Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Progress Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Readiness Trend (Demo Data)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Tasks */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Today's Tasks</h2>
          <div className="space-y-4">
            <TaskItem text="Complete React Native module" time="2h remaining" />
            <TaskItem text="Update resume bullet points" time="Pending" />
            <TaskItem text="Practice system design mock" time="Scheduled 4 PM" />
            <TaskItem text="Apply to Google SWE intern" time="Due tomorrow" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recommended Jobs */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recommended Jobs</h2>
            <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            <JobCard company="Microsoft" role="Software Engineer II" match="89%" location="Seattle, WA" />
            <JobCard company="Stripe" role="Frontend Developer" match="82%" location="Remote" />
            <JobCard company="Airbnb" role="Full Stack Engineer" match="75%" location="San Francisco, CA" />
          </div>
        </div>

        {/* Skill Gaps & Learning */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Skill Gaps to Target</h2>
          <div className="space-y-5">
            <SkillGapItem skill="System Design" progress={30} color="bg-red-500" />
            <SkillGapItem skill="Docker & Kubernetes" progress={55} color="bg-orange-500" />
            <SkillGapItem skill="GraphQL API" progress={80} color="bg-green-500" />
          </div>
        </div>
      </div>

    </motion.div>
  );
}

function DashboardCard({ title, value, subtitle, icon, trend }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</h3>
        <p className={`text-xs mt-2 ${trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
          {subtitle}
        </p>
      </div>
      <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        {icon}
      </div>
    </div>
  );
}

function TaskItem({ text, time }) {
  return (
    <div className="flex items-start gap-3">
      <CheckCircle2 className="text-gray-300 dark:text-gray-600 mt-0.5 shrink-0" size={20} />
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{text}</p>
        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500 dark:text-gray-400">
          <Clock size={12} /> <span>{time}</span>
        </div>
      </div>
    </div>
  );
}

function JobCard({ company, role, match, location }) {
  return (
    <div className="p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer group">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{role}</h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">{company} • {location}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">{match} Match</span>
        </div>
      </div>
    </div>
  );
}

function SkillGapItem({ skill, progress, color }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700 dark:text-gray-300">{skill}</span>
        <span className="text-gray-500 dark:text-gray-400">{progress}%</span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div className={`${color} h-2 rounded-full`} style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
}
