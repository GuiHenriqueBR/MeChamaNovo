import React, { useState, useMemo } from 'react';
import { ArrowLeft, BookOpen, PlayCircle, CheckCircle, Clock, Users, ChevronDown, ChevronUp, Award } from 'lucide-react';
import { ViewState } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import type { Course, CourseModule } from '../data/mock';
import { useCourses } from '../hooks/useData';

export function AcademyView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const { courses, loading: coursesLoading } = useCourses();

  const allCategories = useMemo(
    () => ['Todos', ...Array.from(new Set(courses.map(c => c.category)))],
    [courses],
  );

  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [moduleStates, setModuleStates] = useState<Record<string, boolean>>({});

  // Sync module states when courses load
  React.useEffect(() => {
    if (courses.length === 0) return;
    setModuleStates(prev => {
      if (Object.keys(prev).length > 0) return prev;
      const states: Record<string, boolean> = {};
      courses.forEach(c => c.modules.forEach(m => { states[m.id] = m.completed; }));
      return states;
    });
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (selectedCategory === 'Todos') return courses;
    return courses.filter(c => c.category === selectedCategory);
  }, [selectedCategory, courses]);

  const featured = courses[0] ?? null;

  function toggleModule(moduleId: string) {
    setModuleStates(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  }

  function getCourseProgress(course: Course): number {
    const total = course.modules.length;
    if (total === 0) return 0;
    const completed = course.modules.filter(m => moduleStates[m.id]).length;
    return Math.round((completed / total) * 100);
  }

  if (coursesLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20 overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 pt-12 pb-6 px-4 rounded-b-3xl text-white">
        <div className="flex items-center mb-4">
          <button onClick={() => onNavigate({ name: 'pro_dashboard' })} className="p-2 -ml-2 mr-2 text-white/80 hover:bg-white/10 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold">Academia MeChama</h1>
        </div>
        <p className="text-blue-100 text-sm">Qualifique-se, ganhe certificados e aumente seus ganhos.</p>
      </div>

      <div className="p-4 space-y-5">
        {/* Featured Course */}
        {featured && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative rounded-2xl overflow-hidden shadow-lg">
          <img src={featured.image} alt={featured.title} className="w-full h-44 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-4">
            {featured.enrolled && (
              <span className="inline-block bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full mb-2">Em andamento</span>
            )}
            <h2 className="text-white font-bold text-lg leading-tight">{featured.title}</h2>
            <div className="flex items-center gap-3 mt-2 text-white/80 text-xs">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {featured.duration}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                {featured.modules.length} módulos
              </span>
              <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">{featured.level}</span>
            </div>
            {featured.enrolled && (
              <div className="mt-2.5">
                <div className="w-full bg-white/20 rounded-full h-1.5">
                  <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: `${getCourseProgress(featured)}%` }} />
                </div>
                <p className="text-[10px] text-white/60 mt-1">{getCourseProgress(featured)}% concluído</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setExpandedCourse(expandedCourse === featured.id ? null : featured.id)}
            className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full"
          >
            <PlayCircle className="w-5 h-5" />
          </button>
        </motion.div>
        )}

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {allCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors',
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Course List */}
        <div className="space-y-3">
          {filteredCourses.map((course, idx) => {
            const isExpanded = expandedCourse === course.id;
            const progress = getCourseProgress(course);

            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedCourse(isExpanded ? null : course.id)}
                  className="w-full text-left"
                >
                  <div className="flex gap-3 p-3">
                    <img src={course.image} alt={course.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm leading-tight">{course.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {course.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {course.modules.length} módulos
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={cn(
                          'text-[10px] font-medium px-1.5 py-0.5 rounded',
                          course.level === 'Básico' ? 'bg-green-50 text-green-700' :
                          course.level === 'Intermediário' ? 'bg-yellow-50 text-yellow-700' :
                          'bg-red-50 text-red-700'
                        )}>
                          {course.level}
                        </span>
                        {course.enrolled && (
                          <div className="flex-1 flex items-center gap-2">
                            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="text-[10px] text-gray-400 shrink-0">{progress}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="self-center shrink-0">
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                    </div>
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                        <p className="text-sm text-gray-600 mb-3">{course.description}</p>

                        {/* Certification */}
                        <div className="flex items-center gap-2 bg-amber-50 px-3 py-2 rounded-xl mb-3">
                          <Award className="w-4 h-4 text-amber-600" />
                          <span className="text-xs font-medium text-amber-800">{course.certification}</span>
                        </div>

                        {/* Modules */}
                        <h4 className="text-sm font-bold text-gray-900 mb-2">Módulos</h4>
                        <div className="space-y-1.5">
                          {course.modules.map(mod => (
                            <button
                              key={mod.id}
                              onClick={() => toggleModule(mod.id)}
                              className="w-full flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
                            >
                              <div className={cn(
                                'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
                                moduleStates[mod.id]
                                  ? 'bg-green-600 border-green-600'
                                  : 'border-gray-300'
                              )}>
                                {moduleStates[mod.id] && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                              </div>
                              <span className={cn(
                                'flex-1 text-sm',
                                moduleStates[mod.id] ? 'text-gray-400 line-through' : 'text-gray-700'
                              )}>
                                {mod.title}
                              </span>
                              <span className="text-xs text-gray-400 shrink-0">{mod.duration}</span>
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                          <span>Duração total: {course.duration}</span>
                        </div>

                        <button className={cn(
                          'w-full mt-3 py-3 rounded-xl text-sm font-bold',
                          course.enrolled
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                            : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                        )}>
                          {course.enrolled ? 'Continuar' : 'Iniciar Curso'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
