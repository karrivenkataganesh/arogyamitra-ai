/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  FileText,
  Sparkles,
  RefreshCw,
  X,
  Pill,
  Mic,
  Eye
} from 'lucide-react';
import { SAMPLE_PRESCRIPTIONS } from '../data.js';
import { PrescriptionResult, SamplePrescription } from '../types.js';
import { PrescriptionResultCard } from './PrescriptionResultCard.js';

interface PrescriptionExplainerModeProps {
  selectedLanguage: string;
  onExplainPrescription: (data: {
    imageBase64?: string;
    sampleText?: string;
    sampleId?: string;
    languageCode: string;
  }) => Promise<PrescriptionResult>;
  onSaveToHistory: (result: PrescriptionResult) => void;
  isLoading: boolean;
}

export const PrescriptionExplainerMode: React.FC<PrescriptionExplainerModeProps> = ({
  selectedLanguage,
  onExplainPrescription,
  onSaveToHistory,
  isLoading
}) => {
  const [selectedSample, setSelectedSample] = useState<SamplePrescription | null>(
    SAMPLE_PRESCRIPTIONS[0]
  );
  const [activeTab, setActiveTab] = useState<'photo' | 'voice'>('photo');
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string | null>(null);
  const [dictatedText, setDictatedText] = useState<string>('');
  const [currentResult, setCurrentResult] = useState<PrescriptionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const sampleButtons = [
    { sample: SAMPLE_PRESCRIPTIONS[0], label: 'Acute Bronchitis & Fever Rx' },
    { sample: SAMPLE_PRESCRIPTIONS[1], label: 'Hypertension & Diabetes Maintenance' },
    { sample: SAMPLE_PRESCRIPTIONS[2], label: 'Pediatric Acute Diarrhea & Fever' }
  ];

  const handleSelectSample = (sample: SamplePrescription) => {
    setSelectedSample(sample);
    setUploadedImageBase64(null);
    setErrorMsg(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setUploadedImageBase64(base64);
      setSelectedSample(null);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please drop an image file (PNG, JPG, JPEG).');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImageBase64(reader.result as string);
      setSelectedSample(null);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch {
      setErrorMsg('Could not access camera. Please allow camera permissions or upload an image file.');
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setUploadedImageBase64(dataUrl);
        setSelectedSample(null);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const handleDecode = async () => {
    setErrorMsg(null);

    if (!uploadedImageBase64 && !selectedSample && !dictatedText.trim()) {
      setErrorMsg('Please upload a prescription image, pick a test sample, or speak the prescription text.');
      return;
    }

    try {
      const result = await onExplainPrescription({
        imageBase64: uploadedImageBase64 || undefined,
        sampleText: selectedSample ? selectedSample.doctorHandwritingSampleText : dictatedText || undefined,
        sampleId: selectedSample?.id,
        languageCode: selectedLanguage
      });

      setCurrentResult(result);
      onSaveToHistory(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Prescription analysis failed. Please try another image or test sample.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner Card matching Screenshot 220910 */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#f3f4f6] flex items-center justify-center text-slate-700 shrink-0">
              <FileText className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                  Prescription Interpreter Mode
                </h2>
                <span className="text-sm font-normal text-slate-500 font-sans">
                  (डॉक्टर पर्चा व्याख्या)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Upload doctor notes (handwritten or printed). Gemini Vision decodes medical abbreviations
                (OD, BD, TDS, 1-0-1) into simple regional instructions and visual timing charts.
              </p>
            </div>
          </div>

          {/* Test Samples Pills matching Screenshot 220910 */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-500">Test Samples:</span>
            {sampleButtons.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(item.sample)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center space-x-1.5 ${
                  selectedSample?.id === item.sample.id && !uploadedImageBase64
                    ? 'border-slate-300 bg-slate-100 text-slate-900 font-semibold shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-slate-700" />
                <span className="truncate max-w-[210px]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2-Column Grid matching Screenshot 220910 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left Form Card */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
          {/* Top Pill Tabs matching Screenshot 220910 */}
          <div className="flex items-center p-1 bg-slate-100 rounded-2xl w-full">
            <button
              type="button"
              onClick={() => setActiveTab('photo')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'photo'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Photo Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('voice')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'voice'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>Voice Dictation (बोलकर पर्चा)</span>
            </button>
          </div>

          {activeTab === 'photo' ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                <Upload className="w-4 h-4 text-slate-600" />
                <span>Upload Prescription Photo</span>
              </div>

              {/* Dashed Drop Zone matching Screenshot 220910 */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-white hover:bg-slate-50 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {uploadedImageBase64 ? (
                  <div className="space-y-3 relative">
                    <img
                      src={uploadedImageBase64}
                      alt="Uploaded Prescription"
                      className="max-h-56 rounded-2xl mx-auto shadow-md object-contain"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedImageBase64(null);
                      }}
                      className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors"
                    >
                      Remove Photo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-14 h-14 rounded-full bg-[#f3f4f6] flex items-center justify-center mx-auto text-slate-700 group-hover:text-teal-600 transition-colors">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                        Click or drag doctor prescription note here
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
                        Supports JPG, PNG, WEBP photos of handwritten or printed medical prescriptions.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startCamera();
                      }}
                      className="mt-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center space-x-2 transition-colors shadow-2xs"
                    >
                      <Camera className="w-4 h-4 text-slate-600" />
                      <span>Take Photo with Camera</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                Speak or Paste Prescription Notes
              </label>
              <textarea
                rows={5}
                value={dictatedText}
                onChange={(e) => {
                  setDictatedText(e.target.value);
                  setSelectedSample(null);
                  setUploadedImageBase64(null);
                }}
                placeholder="Doctor prescription text or dictated voice notes e.g. 'Tab Paracetamol 650mg TDS x 3 days, Tab Azithromycin 500mg OD before meal x 5 days'..."
                className="w-full bg-white text-slate-800 p-4 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all leading-relaxed shadow-2xs"
              />
            </div>
          )}

          {/* Camera Modal Popup if active */}
          {isCameraOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Scan Prescription Note</h3>
                  <button onClick={stopCamera} className="p-1 rounded-lg hover:bg-slate-100">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="rounded-2xl overflow-hidden bg-black aspect-4/3 relative">
                  <video ref={videoRef} className="w-full h-full object-cover" />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                <div className="flex items-center justify-end space-x-2">
                  <button
                    onClick={stopCamera}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={capturePhoto}
                    className="px-5 py-2 rounded-xl bg-[#005f69] text-white text-xs font-semibold shadow-md"
                  >
                    Capture & Use Photo
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Decode Action Button matching Screenshot 220910 */}
          <button
            type="button"
            onClick={handleDecode}
            disabled={isLoading}
            className="w-full py-4 px-6 rounded-2xl bg-[#3f4b3b] hover:bg-[#343e30] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Decoding Handwriting & Generating Timings...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Decode Prescription & Generate Dosage Chart (पर्चा समझें)</span>
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Right Column: Result or Ready State matching Screenshot 220910 */}
        <div>
          {currentResult ? (
            <PrescriptionResultCard result={currentResult} onSaveToHistory={onSaveToHistory} />
          ) : (
            <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col items-center justify-center text-center min-h-[500px] space-y-4">
              <div className="w-20 h-20 rounded-full bg-[#f3f4f6] flex items-center justify-center text-slate-700">
                <Pill className="w-8 h-8 text-slate-700" />
              </div>

              <div className="space-y-2 max-w-md">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                  Prescription Analysis Ready
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Upload a doctor's prescription note or select one of the test samples above. Gemini
                  Vision will convert medical abbreviations into plain, simple regional language instructions.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDecode}
                className="mt-2 px-6 py-3 rounded-2xl bg-[#3f4b3b] hover:bg-[#343e30] text-white text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Sample Prescription</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
