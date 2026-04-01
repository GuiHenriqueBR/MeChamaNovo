import React from 'react';
import { ArrowLeft, PlayCircle, Award, BookOpen, Star } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function AcademyView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 pt-12 pb-6 px-4 shadow-md rounded-b-3xl text-white">
        <div className="flex items-center mb-4">
          <button onClick={() => onNavigate({ name: 'pro_dashboard' })} className="p-2 -ml-2 mr-2 text-white/80 hover:bg-white/10 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold">MeChama Academy</h1>
        </div>
        <p className="text-blue-100 text-sm">Qualifique-se, ganhe selos e aumente seus ganhos na plataforma.</p>
      </div>

      <div className="p-4 space-y-6">
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center">
            <Award className="w-5 h-5 mr-2 text-yellow-500" />
            Suas Certificações
          </h2>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center border border-yellow-200">
              <Star className="w-6 h-6 text-yellow-500 fill-current" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Profissional 5 Estrelas</h3>
              <p className="text-xs text-gray-500">Concluído em 10/02/2026</p>
            </div>
          </div>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
            Cursos Recomendados
          </h2>
          <div className="space-y-4">
            {[
              { title: 'Atendimento de Excelência', duration: '2h 30m', level: 'Básico', progress: 0 },
              { title: 'Gestão Financeira para Autônomos', duration: '4h', level: 'Intermediário', progress: 45 },
              { title: 'Marketing Pessoal no MeChama', duration: '1h 45m', level: 'Básico', progress: 0 },
            ].map((course, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + (idx * 0.1) }}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900">{course.title}</h3>
                  <span className="text-[10px] font-bold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">{course.level}</span>
                </div>
                <p className="text-xs text-gray-500 mb-4">Duração: {course.duration}</p>
                
                {course.progress > 0 ? (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-blue-600 font-medium">Em andamento</span>
                      <span className="text-gray-500">{course.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${course.progress}%` }}></div>
                    </div>
                    <button className="w-full mt-3 bg-blue-50 text-blue-700 font-bold py-2 rounded-xl text-sm">
                      Continuar Curso
                    </button>
                  </div>
                ) : (
                  <button className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold py-2 rounded-xl text-sm border border-gray-200 flex items-center justify-center">
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Iniciar Curso
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
