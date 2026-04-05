import { useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Globe3D from '../components/Globe3D.jsx';
import { submitReport } from '../services/api.js';

export default function SubmitPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef(null);
  const mountedRef = useRef(true);

  // step 1 = globe picker, step 2 = photo modal
  const [step, setStep] = useState(1);
  const [coords, setCoords] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(location.state?.error || null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const autoDetectGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('Could not detect location. Please click on the globe.'),
    );
  };

  const handleGenerate = useCallback(async () => {
    if (!coords || submitting) return;
    setSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append('lat', coords.lat);
    formData.append('lng', coords.lng);
    if (photo) formData.append('photo', photo);

    // Navigate immediately to a loading report page
    navigate('/report/generating', {
      state: { coords, generating: true },
    });

    try {
      const { data } = await submitReport(formData);
      navigate(`/report/${data.id}`, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Unknown error';
      // Navigate back to submit with the error shown
      navigate('/submit', { replace: true, state: { error: msg } });
    }
  }, [coords, photo, submitting, navigate]);

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: '#000010' }}>
      <Navbar />

      {/* ═══ FULLSCREEN GLOBE ═══ */}
      <div className="flex-1 mt-14 relative overflow-hidden">
        <Globe3D onLocationSelect={setCoords} selectedCoords={coords} />

        {/* Top-left hint */}
        <div className="absolute top-4 left-4 z-10">
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-medium px-3 py-1.5 rounded-lg"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)' }}
          >
            {coords ? 'Location selected — drag globe to adjust' : 'Click on the globe to pick a location'}
          </motion.p>
        </div>

        {/* GPS button */}
        <button
          onClick={autoDetectGPS}
          className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', color: '#fff', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.75)'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.55)'; }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m6.364 1.636-.707.707M21 12h-1M17.657 17.657l-.707.707M12 21v-1m-5.657-2.343-.707.707M3 12H2m3.343-7.657-.707.707" />
            <circle cx="12" cy="12" r="4" />
          </svg>
          Use my location
        </button>

        {/* Bottom bar: coords + Next button */}
        <AnimatePresence>
          {coords && step === 1 && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-5"
              style={{ background: 'linear-gradient(to top, rgba(0,0,16,0.92) 0%, rgba(0,0,16,0.6) 70%, transparent 100%)' }}
            >
              {/* Coords display */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}>
                  <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Location pinned</p>
                  <p className="text-white/50 text-xs font-mono">{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</p>
                </div>
              </div>

              {/* Next button */}
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-white transition-all active:scale-95"
                style={{ backgroundColor: 'var(--color-accent)', boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-accent-hover)'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--color-accent)'; }}
              >
                Next
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ PHOTO MODAL ═══ */}
        <AnimatePresence>
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,0,16,0.7)', backdropFilter: 'blur(8px)' }}
              onClick={(e) => { if (e.target === e.currentTarget && !submitting) setStep(1); }}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.92, opacity: 0, y: 20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md mx-4 rounded-2xl border overflow-hidden"
                style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
              >
                {/* Modal header */}
                <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: '#8b5cf6' }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Add a photo</h2>
                        <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>Optional — boosts species detection</p>
                      </div>
                    </div>
                    {!submitting && (
                      <button
                        onClick={() => setStep(1)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                        style={{ color: 'var(--color-text-tertiary)' }}
                        onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)'; }}
                        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Modal body */}
                <div className="p-6">
                  <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />

                  {photoPreview ? (
                    <div className="relative rounded-xl overflow-hidden mb-4">
                      <img src={photoPreview} alt="Preview" className="w-full h-48 object-cover" />
                      {!submitting && (
                        <button
                          onClick={() => { setPhoto(null); setPhotoPreview(null); }}
                          className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-sm font-medium transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => fileRef.current?.click()}
                      disabled={submitting}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className="w-full h-40 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-all duration-200 mb-4 disabled:opacity-50"
                      style={{
                        borderColor: isDraggingOver ? 'var(--color-accent)' : 'var(--color-border)',
                        backgroundColor: isDraggingOver ? 'color-mix(in srgb, var(--color-accent) 8%, transparent)' : 'var(--color-bg-tertiary)',
                        transform: isDraggingOver ? 'scale(1.02)' : 'scale(1)',
                      }}
                      onMouseEnter={e => { if (!submitting && !isDraggingOver) e.currentTarget.style.borderColor = 'var(--color-accent)'; }}
                      onMouseLeave={e => { if (!submitting && !isDraggingOver) e.currentTarget.style.borderColor = 'var(--color-border)'; }}
                    >
                      <div className="w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-200" style={{ backgroundColor: 'color-mix(in srgb, #8b5cf6 12%, transparent)', transform: isDraggingOver ? 'scale(1.1)' : 'scale(1)' }}>
                        <svg className="w-5 h-5" fill="none" stroke="#8b5cf6" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                        </svg>
                      </div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                        {isDraggingOver ? 'Drop your photo here' : 'Click to upload or drag & drop'}
                      </p>
                    </button>
                  )}

                  {/* Location reminder */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg mb-5" style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
                    <svg className="w-3.5 h-3.5 shrink-0 text-green-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                    </svg>
                    <span className="text-xs font-mono" style={{ color: 'var(--color-text-tertiary)' }}>
                      {coords?.lat.toFixed(5)}, {coords?.lng.toFixed(5)}
                    </span>
                  </div>

                  {error && (
                    <div className="mb-4 px-3 py-2.5 rounded-lg border text-xs font-medium" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#b91c1c' }}>
                      {error}
                    </div>
                  )}

                  {/* Action button */}
                  <button
                    onClick={handleGenerate}
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-xl text-sm text-white transition-all disabled:opacity-70"
                    style={{ backgroundColor: 'var(--color-accent)', boxShadow: '0 6px 20px color-mix(in srgb, var(--color-accent) 30%, transparent)' }}
                    onMouseEnter={e => { if (!submitting) e.currentTarget.style.backgroundColor = 'var(--color-accent-hover)'; }}
                    onMouseLeave={e => { if (!submitting) e.currentTarget.style.backgroundColor = 'var(--color-accent)'; }}
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        Generating…
                      </>
                    ) : (
                      <>
                        Generate Report
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}