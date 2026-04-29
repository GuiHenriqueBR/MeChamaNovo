import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ArrowLeft, Camera, Plus, X, Upload, FileCheck, UserCircle } from 'lucide-react';
import { motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useCurrentPro } from '../hooks/useData';
import { isDemoModeEnabled, isSupabaseConfigured, supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ViewState } from '../App';

const ALL_SPECIALTIES = ['Ar-condicionado', 'Elétrica', 'Hidráulica', 'Pintura', 'Limpeza', 'Montagem', 'Jardinagem', 'Reformas'];
const ALL_LANGUAGES = ['Português', 'Inglês', 'Espanhol', 'Francês'];
const DAY_LABELS: Record<string, string> = {
  seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado', dom: 'Domingo',
};

const DAY_NUMBERS: Record<string, number> = {
  dom: 0,
  seg: 1,
  ter: 2,
  qua: 3,
  qui: 4,
  sex: 5,
  sab: 6,
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

interface ProProfileEditViewProps {
  onNavigate: (view: ViewState) => void;
  onSwitchRole?: () => void;
  isSwitchingRole?: boolean;
}

export function ProProfileEditView({ onNavigate, onSwitchRole, isSwitchingRole = false }: ProProfileEditViewProps) {
  const { pro, loading: proLoading } = useCurrentPro();
  const { profile } = useAuth();
  const { showToast } = useToast();
  const isDemoMode = isDemoModeEnabled();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(pro?.name ?? '');
  const [bio, setBio] = useState(pro?.bio ?? '');
  const [location, setLocation] = useState(pro?.location ?? '');
  const [areaKm, setAreaKm] = useState(pro?.areaKm ?? 0);
  const [avatarUrl, setAvatarUrl] = useState(pro?.avatar ?? '');
  const [languages, setLanguages] = useState<string[]>(pro ? [...pro.languages] : []);
  const [specialties, setSpecialties] = useState<string[]>(pro ? [pro.category] : []);
  const [availability, setAvailability] = useState<Record<string, { enabled: boolean; start: string; end: string }>>(() => {
    const result: Record<string, { enabled: boolean; start: string; end: string }> = {};
    for (const key of Object.keys(DAY_LABELS)) {
      const slots = pro?.availability[key];
      if (slots && slots.length > 0) {
        result[key] = { enabled: true, start: slots[0].start, end: slots[0].end };
      } else {
        result[key] = { enabled: false, start: '08:00', end: '18:00' };
      }
    }
    return result;
  });
  const [certifications, setCertifications] = useState<string[]>([]);
  const [document, setDocument] = useState('');
  const [documents, setDocuments] = useState<{ name: string; status: string }[]>([]);
  const [portfolio, setPortfolio] = useState<string[]>(pro?.portfolio.map(item => item.url) ?? []);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingPortfolio, setIsUploadingPortfolio] = useState(false);

  useEffect(() => {
    if (!pro) return;

    setName(pro.name);
    setBio(pro.bio);
    setLocation(pro.location);
    setAreaKm(pro.areaKm);
    setAvatarUrl(pro.avatar);
    setLanguages([...pro.languages]);
    setSpecialties([pro.category]);
    setPortfolio(pro.portfolio.map(item => item.url));
    setAvailability(() => {
      const nextAvailability: Record<string, { enabled: boolean; start: string; end: string }> = {};
      for (const key of Object.keys(DAY_LABELS)) {
        const slots = pro.availability[key];
        nextAvailability[key] = slots && slots.length > 0
          ? { enabled: true, start: slots[0].start, end: slots[0].end }
          : { enabled: false, start: '08:00', end: '18:00' };
      }
      return nextAvailability;
    });
  }, [pro]);

  function formatDocument(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 14);
    if (digits.length <= 11) {
      return digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    return digits
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }

  function getValidatedImageFile(file: File | undefined): File | null {
    if (!file) return null;
    if (!file.type.startsWith('image/')) {
      showToast('Selecione um arquivo de imagem', 'error');
      return null;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      showToast('A imagem deve ter até 5 MB', 'error');
      return null;
    }
    return file;
  }

  function getFileExtension(file: File): string {
    return file.name.split('.').pop()?.toLowerCase() || 'jpg';
  }

  async function uploadPublicImage(bucket: 'avatars' | 'portfolio', file: File): Promise<string> {
    if (!profile) throw new Error('Usuário não autenticado');

    const fileId = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now());
    const filePath = `${profile.id}/${Date.now()}-${fileId}.${getFileExtension(file)}`;
    const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

    if (error) throw error;

    return supabase.storage.from(bucket).getPublicUrl(filePath).data.publicUrl;
  }

  function getStoragePathFromPublicUrl(bucket: 'portfolio', url: string): string | null {
    const marker = `/storage/v1/object/public/${bucket}/`;
    const markerIndex = url.indexOf(marker);
    if (markerIndex === -1) return null;
    return decodeURIComponent(url.slice(markerIndex + marker.length));
  }

  async function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = getValidatedImageFile(event.target.files?.[0]);
    event.target.value = '';
    if (!file) return;

    if (!isSupabaseConfigured()) {
      if (isDemoMode) {
        setAvatarUrl(URL.createObjectURL(file));
        showToast('Foto de perfil atualizada em modo demo.', 'info');
        return;
      }

      showToast('Supabase Storage não configurado. Não é possível enviar avatar real.', 'error');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const publicUrl = await uploadPublicImage('avatars', file);
      setAvatarUrl(publicUrl);
      showToast('Foto enviada. Salve o perfil para confirmar.', 'success');
    } catch (error) {
      console.error('Failed to upload avatar', { error });
      showToast('Não foi possível enviar a foto de perfil.', 'error');
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handlePortfolioFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = getValidatedImageFile(event.target.files?.[0]);
    event.target.value = '';
    if (!file) return;

    if (!isSupabaseConfigured()) {
      if (isDemoMode) {
        setPortfolio(prev => [...prev, URL.createObjectURL(file)]);
        showToast('Imagem adicionada ao portfólio em modo demo.', 'info');
        return;
      }

      showToast('Supabase Storage não configurado. Não é possível enviar portfólio real.', 'error');
      return;
    }

    if (!profile) {
      showToast('Usuário não autenticado', 'error');
      return;
    }

    setIsUploadingPortfolio(true);
    try {
      const publicUrl = await uploadPublicImage('portfolio', file);
      const { error } = await supabase.from('portfolio_items').insert({
        professional_id: profile.id,
        title: `Trabalho ${portfolio.length + 1}`,
        image_url: publicUrl,
        display_order: portfolio.length,
      });

      if (error) throw error;

      setPortfolio(prev => [...prev, publicUrl]);
      showToast('Imagem adicionada ao portfólio.', 'success');
    } catch (error) {
      console.error('Failed to upload portfolio image', { error });
      showToast('Não foi possível adicionar a imagem ao portfólio.', 'error');
    } finally {
      setIsUploadingPortfolio(false);
    }
  }

  if (proLoading || !pro) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  function toggleLanguage(lang: string) {
    setLanguages(prev => prev.includes(lang) ? prev.filter(language => language !== lang) : [...prev, lang]);
  }

  function toggleSpecialty(spec: string) {
    if (!isDemoMode) {
      showToast('Alteração de especialidade exige seleção de categoria real no cadastro profissional.', 'error');
      return;
    }

    setSpecialties(prev => prev.includes(spec) ? prev.filter(specialty => specialty !== spec) : [...prev, spec]);
  }

  function updateAvailability(day: string, field: 'enabled' | 'start' | 'end', value: string | boolean) {
    setAvailability(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  }

  async function handleSave() {
    if (name.trim().length < 3) {
      showToast('Informe um nome válido', 'error');
      return;
    }
    if (bio.trim().length < 20) {
      showToast('A bio deve ter pelo menos 20 caracteres', 'error');
      return;
    }
    if (!location.trim()) {
      showToast('Informe sua localização', 'error');
      return;
    }

    if (!isSupabaseConfigured()) {
      showToast(
        isDemoMode ? 'Perfil atualizado em modo demo.' : 'Supabase não configurado. Não é possível salvar perfil sem backend.',
        isDemoMode ? 'info' : 'error',
      );
      return;
    }

    if (!profile) {
      showToast('Usuário não autenticado', 'error');
      return;
    }

    const availabilityRows = Object.entries(availability)
      .filter(([, slot]) => slot.enabled)
      .map(([day, slot]) => ({
        professional_id: profile.id,
        day_of_week: DAY_NUMBERS[day],
        start_time: slot.start,
        end_time: slot.end,
      }));

    setIsSaving(true);
    try {
      const { error: profileError } = await supabase.from('profiles').update({
        full_name: name.trim(),
        cpf: document.replace(/\D/g, '') || null,
        avatar_url: avatarUrl || null,
      }).eq('id', profile.id);

      if (profileError) throw profileError;

      const { error: professionalError } = await supabase.from('professional_profiles').update({
        bio: bio.trim(),
        location: location.trim(),
        area_km: areaKm,
        languages,
      }).eq('id', profile.id);

      if (professionalError) throw professionalError;

      const { error: deleteAvailabilityError } = await supabase
        .from('professional_availability')
        .delete()
        .eq('professional_id', profile.id);

      if (deleteAvailabilityError) throw deleteAvailabilityError;

      if (availabilityRows.length > 0) {
        const { error: insertAvailabilityError } = await supabase
          .from('professional_availability')
          .insert(availabilityRows);

        if (insertAvailabilityError) throw insertAvailabilityError;
      }

      showToast('Perfil atualizado com sucesso.', 'success');
    } catch (error) {
      console.error('Failed to update professional profile', { error });
      showToast('Não foi possível salvar o perfil profissional.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  function addCertification() {
    if (!isDemoMode) {
      showToast('Certificações precisam de upload e verificação real antes de aparecerem no perfil.', 'error');
      return;
    }

    const nextCertification = `Certificação adicional ${certifications.length + 1}`;
    setCertifications(prev => [...prev, nextCertification]);
    showToast('Certificação adicionada em modo demo.', 'info');
  }

  function changeAvatar() {
    avatarInputRef.current?.click();
  }

  function removeDocument(index: number) {
    if (!isDemoMode) {
      showToast('Remoção de documentos precisa do fluxo real de verificação.', 'error');
      return;
    }

    setDocuments(prev => prev.filter((_, documentIndex) => documentIndex !== index));
  }

  function addDocument() {
    if (!isDemoMode) {
      showToast('Documentos precisam de upload seguro e análise antes de serem adicionados.', 'error');
      return;
    }

    const nextDocumentNumber = documents.length + 1;
    setDocuments(prev => [
      ...prev,
      { name: `Documento ${nextDocumentNumber}`, status: 'pendente' },
    ]);
    showToast('Documento adicionado em modo demo.', 'info');
  }

  async function removePortfolioImage(url: string) {
    if (!isSupabaseConfigured()) {
      if (isDemoMode) {
        setPortfolio(prev => prev.filter(itemUrl => itemUrl !== url));
        showToast('Imagem removida do portfólio em modo demo.', 'info');
        return;
      }

      showToast('Supabase não configurado. Não é possível remover portfólio real.', 'error');
      return;
    }

    if (!profile) {
      showToast('Usuário não autenticado', 'error');
      return;
    }

    const { error } = await supabase
      .from('portfolio_items')
      .delete()
      .eq('professional_id', profile.id)
      .eq('image_url', url);

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    const storagePath = getStoragePathFromPublicUrl('portfolio', url);
    if (storagePath) await supabase.storage.from('portfolio').remove([storagePath]);
    setPortfolio(prev => prev.filter(itemUrl => itemUrl !== url));
    showToast('Imagem removida do portfólio.', 'success');
  }

  function addPortfolioImage() {
    portfolioInputRef.current?.click();
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => onNavigate({ name: 'pro_dashboard' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Editar Perfil</h1>
        </div>
        <button onClick={() => void handleSave()} disabled={isSaving} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-60">
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <UserCircle className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900">Perfil cliente</p>
              <p className="text-xs text-gray-500">Volte para contratar serviços e acompanhar seus pedidos como cliente.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchRole}
            disabled={!onSwitchRole || isSwitchingRole}
            className="mt-3 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSwitchingRole ? 'Trocando...' : 'Usar perfil cliente'}
          </button>
        </motion.div>

        {/* Avatar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
          <div className="relative">
            <img src={avatarUrl || pro.avatar} alt={name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg" />
            <button onClick={changeAvatar} disabled={isUploadingAvatar} className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-md disabled:opacity-60">
              <Camera className="w-4 h-4" />
            </button>
            <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarFileChange} className="hidden" />
          </div>
          <p className="text-xs text-gray-400 mt-2">{isUploadingAvatar ? 'Enviando...' : 'Alterar Foto'}</p>
        </motion.div>

        {/* Basic Fields */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Nome</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Localização</label>
            <input
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">CPF ou CNPJ</label>
            <input
              value={document}
              onChange={e => setDocument(formatDocument(e.target.value))}
              placeholder="000.000.000-00"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-1">Raio de Atendimento: {areaKm} km</label>
            <input
              type="range"
              min={1}
              max={50}
              value={areaKm}
              onChange={e => setAreaKm(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>1 km</span>
              <span>50 km</span>
            </div>
          </div>
        </motion.div>

        {/* Languages */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Idiomas</h3>
          <div className="flex flex-wrap gap-2">
            {ALL_LANGUAGES.map(lang => (
              <button
                key={lang}
                onClick={() => toggleLanguage(lang)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                  languages.includes(lang)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-gray-50 text-gray-600 border-gray-200'
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Specialties */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Especialidades</h3>
          <div className="flex flex-wrap gap-2">
            {ALL_SPECIALTIES.map(spec => (
              <button
                key={spec}
                onClick={() => toggleSpecialty(spec)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                  specialties.includes(spec)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-gray-50 text-gray-600 border-gray-200'
                )}
              >
                {spec}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Availability */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Disponibilidade</h3>
          <div className="space-y-3">
            {Object.entries(DAY_LABELS).map(([key, label]) => {
              const day = availability[key];
              return (
                <div key={key} className="flex items-center gap-3">
                  <label className="flex items-center gap-2 min-w-[90px]">
                    <input
                      type="checkbox"
                      checked={day.enabled}
                      onChange={e => updateAvailability(key, 'enabled', e.target.checked)}
                      className="w-4 h-4 rounded accent-blue-600"
                    />
                    <span className={cn('text-sm font-medium', day.enabled ? 'text-gray-900' : 'text-gray-400')}>{label}</span>
                  </label>
                  {day.enabled && (
                    <div className="flex items-center gap-1.5 text-sm">
                      <input
                        type="time"
                        value={day.start}
                        onChange={e => updateAvailability(key, 'start', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs"
                      />
                      <span className="text-gray-400">—</span>
                      <input
                        type="time"
                        value={day.end}
                        onChange={e => updateAvailability(key, 'end', e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Certifications */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Certificações</h3>
          <div className="space-y-2">
            {certifications.map(cert => (
              <div key={cert} className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-xl">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm font-medium text-green-800">{cert}</span>
              </div>
            ))}
          </div>
          <button onClick={addCertification} className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-medium text-blue-600 border border-dashed border-blue-300 rounded-xl py-2.5 hover:bg-blue-50 transition-colors">
            <Plus className="w-4 h-4" />
            Adicionar certificação
          </button>
        </motion.div>

        {/* Documents */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Documentos e Certificados</h3>
          <div className="space-y-2">
            {documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-xl">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-800">{doc.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-[10px] font-bold px-2 py-0.5 rounded-full',
                    doc.status === 'verificado'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  )}>
                    {doc.status === 'verificado' ? 'Verificado' : 'Pendente'}
                  </span>
                  <button onClick={() => removeDocument(index)} className="p-1 text-gray-400 hover:text-red-500 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={addDocument}
            className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-medium text-blue-600 border border-dashed border-blue-300 rounded-xl py-2.5 hover:bg-blue-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Adicionar Documento
          </button>
        </motion.section>

        {/* Portfolio */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm mb-3">Portfólio de Trabalhos</h3>
          <div className="grid grid-cols-3 gap-2">
            {portfolio.map((url, index) => (
              <div key={url} className="relative aspect-square rounded-xl overflow-hidden group">
                <img src={url} alt={`Trabalho ${index + 1}`} className="w-full h-full object-cover" />
                <button
                  onClick={() => void removePortfolioImage(url)}
                  className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={addPortfolioImage}
              disabled={isUploadingPortfolio}
              className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-blue-500 hover:text-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span className="text-[10px] font-medium">{isUploadingPortfolio ? 'Enviando...' : 'Adicionar Foto'}</span>
            </button>
            <input ref={portfolioInputRef} type="file" accept="image/*" onChange={handlePortfolioFileChange} className="hidden" />
          </div>
        </motion.section>
      </div>
    </div>
  );
}
