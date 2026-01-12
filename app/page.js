'use client';

import React, { useState, useCallback } from 'react';
import { Upload, Sparkles, Copy, Check, Home, DollarSign, Bed, Bath, Square, MapPin, ChevronDown, Image, X, CreditCard, Zap, FileText, Instagram, Mail, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function ListingWords() {
  const [step, setStep] = useState('upload');
  const [images, setImages] = useState([]);
  const [propertyDetails, setPropertyDetails] = useState({
    address: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    sqft: '',
    propertyType: 'Single Family Home',
    yearBuilt: '',
    highlights: '',
    neighborhood: '',
  });
  const [generatedContent, setGeneratedContent] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const propertyTypes = ['Single Family Home', 'Condo', 'Townhouse', 'Multi-Family', 'Land', 'Commercial'];

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      const newImages = files.slice(0, 10 - images.length).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
      }));
      setImages(prev => [...prev, ...newImages]);
    }
  }, [images]);

  const handleFileSelect = (e) => {
    const files = [...e.target.files].filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      const newImages = files.slice(0, 10 - images.length).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
      }));
      setImages(prev => [...prev, ...newImages]);
    }
  };

  const handleCopy = async (text, field) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Convert images to base64 for API
  const imagesToBase64 = async () => {
    const imageData = [];
    for (const img of images.slice(0, 3)) {
      try {
        const buffer = await img.file.arrayBuffer();
        const base64 = btoa(
          new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
        );
        imageData.push({
          base64,
          mediaType: img.file.type,
        });
      } catch (e) {
        console.error('Error converting image:', e);
      }
    }
    return imageData;
  };

  const generateContent = async () => {
    setStep('generating');
    setIsProcessing(true);
    setError(null);

    try {
      const imageData = await imagesToBase64();
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyDetails, imageData }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate content');
      }

      setGeneratedContent(data.content);
      setStep('results');
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.message);
      setStep('payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // For demo - skip payment and generate directly
      // In production, implement full Stripe checkout
      await generateContent();
    } catch (err) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  const ContentBlock = ({ title, content, field, icon: Icon }) => (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 mb-4">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Icon size={18} className="text-emerald-500" />
          <h3 className="m-0 text-sm font-semibold text-white">{title}</h3>
        </div>
        <button
          onClick={() => handleCopy(Array.isArray(content) ? content.join('\n\n') : content, field)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white transition-all ${
            copiedField === field ? 'bg-emerald-500' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          {copiedField === field ? <Check size={14} /> : <Copy size={14} />}
          {copiedField === field ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="bg-black/30 rounded-lg p-4 text-[13px] leading-relaxed text-white/85 whitespace-pre-wrap max-h-[300px] overflow-y-auto">
        {Array.isArray(content) ? content.join('\n\n') : content}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] font-sans text-white">
      {/* Header */}
      <header className="px-8 py-5 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <Home size={22} className="text-white" />
          </div>
          <div>
            <h1 className="m-0 text-xl font-bold">ListingWords</h1>
            <p className="m-0 text-[11px] text-white/50">by PropertyPack</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/15 rounded-full text-sm font-semibold text-emerald-500">
          <Zap size={16} />
          $5 per listing
        </div>
      </header>

      {/* Progress Steps */}
      <div className="flex justify-center py-6 gap-2">
        {['upload', 'details', 'payment', 'results'].map((s, i) => {
          const steps = ['upload', 'details', 'payment', 'results'];
          const currentIdx = step === 'generating' ? 3 : steps.indexOf(step);
          return (
            <React.Fragment key={s}>
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  i <= currentIdx ? 'bg-emerald-500' : 'bg-white/10'
                }`}>
                  {i < currentIdx ? <Check size={14} /> : i + 1}
                </div>
                <span className={`text-xs capitalize ${i === currentIdx ? 'text-white' : 'text-white/50'}`}>
                  {s === 'upload' ? 'Photos' : s}
                </span>
              </div>
              {i < 3 && (
                <div className={`w-10 h-0.5 ${i < currentIdx ? 'bg-emerald-500' : 'bg-white/10'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Error Display */}
      {error && (
        <div className="max-w-3xl mx-auto mb-6 px-6">
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle size={20} className="text-red-500" />
            <div className="flex-1">
              <div className="font-semibold text-red-500">Error</div>
              <div className="text-sm text-white/70">{error}</div>
            </div>
            <button onClick={() => setError(null)} className="text-white/50 hover:text-white">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 pb-12">
        {/* Upload Step */}
        {step === 'upload' && (
          <div>
            <div className="text-center mb-8">
              <h2 className="m-0 mb-2 text-3xl font-bold">Drop your listing photos</h2>
              <p className="m-0 text-white/60">We'll analyze them to create compelling content</p>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-input').click()}
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
                dragActive ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/20 bg-white/[0.02]'
              }`}
            >
              <input
                id="file-input"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload size={28} className="text-emerald-500" />
              </div>
              <p className="m-0 mb-2 text-base font-medium">Drag & drop photos here</p>
              <p className="m-0 text-sm text-white/50">or click to browse • Up to 10 images</p>
            </div>

            {images.length > 0 && (
              <div className="mt-6 grid grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-square">
                    <img src={img.preview} alt="" className="w-full h-full object-cover rounded-xl" />
                    <button
                      onClick={(e) => { e.stopPropagation(); setImages(prev => prev.filter((_, idx) => idx !== i)); }}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 border-none flex items-center justify-center cursor-pointer"
                    >
                      <X size={14} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setStep('details')}
              disabled={images.length === 0}
              className={`w-full mt-6 py-4 rounded-xl text-base font-semibold transition-all ${
                images.length > 0
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 cursor-pointer'
                  : 'bg-white/10 cursor-not-allowed opacity-50'
              }`}
            >
              Continue with {images.length} photo{images.length !== 1 ? 's' : ''}
            </button>
          </div>
        )}

        {/* Details Step */}
        {step === 'details' && (
          <div>
            <div className="text-center mb-8">
              <h2 className="m-0 mb-2 text-3xl font-bold">Property Details</h2>
              <p className="m-0 text-white/60">The more details you provide, the better your content</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs text-white/60 mb-1.5">Property Address *</label>
                <input
                  type="text"
                  placeholder="123 Main St, City, State"
                  value={propertyDetails.address}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, address: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Listing Price *</label>
                <input
                  type="text"
                  placeholder="499000"
                  value={propertyDetails.price}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, price: e.target.value.replace(/\D/g, '') })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Property Type</label>
                <select
                  value={propertyDetails.propertyType}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, propertyType: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500 appearance-none cursor-pointer"
                >
                  {propertyTypes.map(type => (
                    <option key={type} value={type} className="bg-[#1a1a2e]">{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Bedrooms *</label>
                <input
                  type="text"
                  placeholder="3"
                  value={propertyDetails.bedrooms}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, bedrooms: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Bathrooms *</label>
                <input
                  type="text"
                  placeholder="2"
                  value={propertyDetails.bathrooms}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, bathrooms: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Square Feet</label>
                <input
                  type="text"
                  placeholder="1800"
                  value={propertyDetails.sqft}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, sqft: e.target.value.replace(/\D/g, '') })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-white/60 mb-1.5">Year Built</label>
                <input
                  type="text"
                  placeholder="2005"
                  value={propertyDetails.yearBuilt}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, yearBuilt: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs text-white/60 mb-1.5">Neighborhood</label>
                <input
                  type="text"
                  placeholder="Downtown, Westside Heights, etc."
                  value={propertyDetails.neighborhood}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, neighborhood: e.target.value })}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs text-white/60 mb-1.5">Key Features & Highlights</label>
                <textarea
                  placeholder="Updated kitchen, hardwood floors, large backyard, new HVAC, etc."
                  value={propertyDetails.highlights}
                  onChange={(e) => setPropertyDetails({ ...propertyDetails, highlights: e.target.value })}
                  rows={3}
                  className="w-full p-3.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:border-emerald-500 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep('upload')}
                className="px-6 py-4 bg-white/10 rounded-xl text-sm cursor-pointer hover:bg-white/20 transition-all"
              >
                Back
              </button>
              <button
                onClick={() => setStep('payment')}
                disabled={!propertyDetails.address || !propertyDetails.bedrooms || !propertyDetails.bathrooms}
                className={`flex-1 py-4 rounded-xl text-base font-semibold transition-all ${
                  propertyDetails.address && propertyDetails.bedrooms && propertyDetails.bathrooms
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 cursor-pointer'
                    : 'bg-white/10 cursor-not-allowed opacity-50'
                }`}
              >
                Continue to Payment
              </button>
            </div>
          </div>
        )}

        {/* Payment Step */}
        {step === 'payment' && (
          <div>
            <div className="text-center mb-8">
              <h2 className="m-0 mb-2 text-3xl font-bold">Complete Your Order</h2>
              <p className="m-0 text-white/60">One-time payment • No subscription</p>
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 mb-6">
              <h3 className="m-0 mb-4 text-sm font-semibold text-white/60 uppercase">You'll Receive</h3>
              
              {[
                { icon: FileText, label: 'MLS Listing Description', desc: 'Professional, compelling copy' },
                { icon: Instagram, label: 'Social Media Caption', desc: 'Ready-to-post with hashtags' },
                { icon: Image, label: 'Instagram Carousel Guide', desc: '5-slide content strategy' },
                { icon: Mail, label: 'Email Template', desc: 'Buyer outreach email' },
              ].map((item, i) => (
                <div key={i} className={`flex items-center gap-3 py-3 ${i < 3 ? 'border-b border-white/5' : ''}`}>
                  <div className="w-9 h-9 bg-emerald-500/15 rounded-lg flex items-center justify-center shrink-0">
                    <item.icon size={18} className="text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="text-xs text-white/50">{item.desc}</div>
                  </div>
                  <CheckCircle size={18} className="text-emerald-500 shrink-0" />
                </div>
              ))}

              <div className="flex justify-between items-center mt-5 pt-5 border-t border-white/10">
                <span className="text-base font-medium">Total</span>
                <span className="text-3xl font-bold text-emerald-500">$5.00</span>
              </div>
            </div>

            <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-4 mb-4 text-sm text-white/80 text-center">
              🔒 Secure payment powered by Stripe
            </div>

            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full py-4 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl text-base font-semibold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-all disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard size={20} />
                  Pay $5.00 & Generate Content
                </>
              )}
            </button>

            <button
              onClick={() => setStep('details')}
              disabled={isProcessing}
              className="w-full mt-3 py-3.5 bg-transparent border border-white/20 rounded-xl text-sm text-white/70 cursor-pointer hover:bg-white/5 transition-all disabled:opacity-50"
            >
              Go Back
            </button>
          </div>
        )}

        {/* Generating Step */}
        {step === 'generating' && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <Sparkles size={36} className="text-white" />
            </div>
            <h2 className="m-0 mb-2 text-2xl font-bold">Creating Your Content</h2>
            <p className="m-0 text-white/60">AI is generating professional copy for your listing...</p>
          </div>
        )}

        {/* Results Step */}
        {step === 'results' && generatedContent && (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-white" />
              </div>
              <h2 className="m-0 mb-2 text-3xl font-bold">Your Content is Ready!</h2>
              <p className="m-0 text-white/60">Copy and paste anywhere • Edit as needed</p>
            </div>

            <ContentBlock title="MLS Description" content={generatedContent.mlsDescription} field="mls" icon={FileText} />
            <ContentBlock title="Social Media Caption" content={generatedContent.socialCaption} field="social" icon={Instagram} />
            <ContentBlock title="Instagram Carousel Strategy" content={generatedContent.instagramCarousel} field="carousel" icon={Image} />
            <ContentBlock title="Email Template" content={generatedContent.emailTemplate} field="email" icon={Mail} />
            <ContentBlock title="Hashtags" content={generatedContent.hashtags} field="hashtags" icon={Sparkles} />

            <button
              onClick={() => {
                setStep('upload');
                setImages([]);
                setPropertyDetails({
                  address: '', price: '', bedrooms: '', bathrooms: '', sqft: '',
                  propertyType: 'Single Family Home', yearBuilt: '', highlights: '', neighborhood: '',
                });
                setGeneratedContent(null);
              }}
              className="w-full mt-6 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl text-base font-semibold cursor-pointer"
            >
              Create Another Listing
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
