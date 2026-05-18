'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, Globe, ArrowRight, CheckCircle } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { AlertBanner } from '../components/AlertBanner';
import { MOCK_JOURNAL } from '../data/mock';

interface FormState {
  issn: string;
  journalName: string;
  ojsFile: string;
  auditFile: string;
}

export default function UploadPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    issn: '',
    journalName: '',
    ojsFile: '',
    auditFile: '',
  });
  const [loading, setLoading] = useState(false);
  const [useDemo, setUseDemo] = useState(false);

  const handleLoadDemo = () => {
    setForm({
      issn: MOCK_JOURNAL.issn,
      journalName: MOCK_JOURNAL.name,
      ojsFile: 'edu_colmex_backup_2026_04.tar.gz',
      auditFile: 'dpyx_audit_edu_colmex_2026_04_10.html',
    });
    setUseDemo(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.issn.trim()) return;
    setLoading(true);
    // Simulate processing
    setTimeout(() => {
      router.push('/ojs/dashboard');
    }, 1800);
  };

  return (
    <div>
      <SectionHeader
        title="Cargar insumos"
        subtitle="Proporciona el backup de OJS, el reporte de auditoría dPyx y el ISSN de tu revista para generar el dashboard."
      />

      <div className="max-w-2xl space-y-6">
        {/* Demo banner */}
        <AlertBanner
          type="info"
          title="Modo demostración disponible"
          message="Carga los datos de demostración de Estudios Demográficos y Urbanos (El Colegio de México) para explorar todas las funcionalidades del dashboard."
          action={{
            label: 'Cargar demo',
            onClick: handleLoadDemo,
          }}
        />

        {useDemo && (
          <AlertBanner
            type="success"
            title="Datos de demostración cargados"
            message="EDU · ISSN 2448-6515 · El Colegio de México — todos los módulos tienen datos completos."
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ISSN */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Globe size={18} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">Identificación de la revista</h3>
              <span className="text-xs text-red-500 font-medium">Requerido</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">ISSN</label>
                <input
                  type="text"
                  value={form.issn}
                  onChange={(e) => setForm((f) => ({ ...f, issn: e.target.value }))}
                  placeholder="0000-0000"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-400 mt-1">ISSN electrónico o impreso</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nombre de la revista</label>
                <input
                  type="text"
                  value={form.journalName}
                  onChange={(e) => setForm((f) => ({ ...f, journalName: e.target.value }))}
                  placeholder="Nombre completo"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* OJS Backup */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={18} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">Backup OJS</h3>
              <span className="text-xs text-slate-400 font-medium">Opcional</span>
            </div>
            <div className={[
              'border-2 border-dashed rounded-xl p-8 text-center transition-colors',
              form.ojsFile ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:border-blue-300',
            ].join(' ')}>
              {form.ojsFile ? (
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle size={18} className="text-emerald-600" />
                  <span className="text-sm text-emerald-700 font-medium">{form.ojsFile}</span>
                </div>
              ) : (
                <div>
                  <Upload size={28} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Arrastra el archivo .tar.gz o .zip aquí</p>
                  <p className="text-xs text-slate-400 mt-1">Generado desde OJS: Herramientas → Importar/Exportar → Respaldo nativo</p>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, ojsFile: 'archivo_backup.tar.gz' }))}
                    className="mt-3 text-xs text-blue-600 font-medium hover:underline"
                  >
                    Seleccionar archivo
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              El backup permite analizar: envíos, revisores, tiempos editoriales y datos COUNTER R5.
              Sin él, los módulos de salud editorial y uso usarán datos de OpenAlex.
            </p>
          </div>

          {/* dPyx Audit */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Globe size={18} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">Reporte de auditoría dPyx</h3>
              <span className="text-xs text-slate-400 font-medium">Opcional</span>
            </div>
            <div className={[
              'border-2 border-dashed rounded-xl p-8 text-center transition-colors',
              form.auditFile ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:border-blue-300',
            ].join(' ')}>
              {form.auditFile ? (
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle size={18} className="text-emerald-600" />
                  <span className="text-sm text-emerald-700 font-medium">{form.auditFile}</span>
                </div>
              ) : (
                <div>
                  <Upload size={28} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Archivo HTML del reporte dPyx</p>
                  <p className="text-xs text-slate-400 mt-1">Generado por eScire con el sistema dPyx de auditoría de visibilidad</p>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, auditFile: 'auditoria_dpyx.html' }))}
                    className="mt-3 text-xs text-blue-600 font-medium hover:underline"
                  >
                    Seleccionar archivo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* What will be fetched */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-600 mb-2">El sistema consultará automáticamente:</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: '🔬', label: 'OpenAlex API', desc: 'Métricas y benchmark' },
                { icon: '🔗', label: 'CrossRef API', desc: 'Cobertura de DOIs' },
                { icon: '📖', label: 'DOAJ API', desc: 'Estado de indexación' },
              ].map((item) => (
                <div key={item.label} className="bg-white border border-slate-200 rounded-lg p-2.5 text-center">
                  <div className="text-lg mb-1">{item.icon}</div>
                  <p className="text-xs font-medium text-slate-700">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!form.issn.trim() || loading}
            className={[
              'w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold transition-all',
              form.issn.trim() && !loading
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed',
            ].join(' ')}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Procesando insumos...
              </>
            ) : (
              <>
                Generar dashboard
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
