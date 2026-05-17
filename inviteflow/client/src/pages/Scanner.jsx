import { useState, useEffect, useRef } from 'react';
import { QrCode, CheckCircle, XCircle, AlertTriangle, Radio } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { verifyAPI } from '@/api';
import { useAuth } from '@/hooks/useAuth';
import { Html5QrcodeScanner } from 'html5-qrcode';
import toast from 'react-hot-toast';

const RESULT_TYPES = { SUCCESS: 'success', ALREADY: 'already', ERROR: 'error' };

function ResultCard({ result }) {
  if (!result) return null;
  const configs = {
    success: { bg: 'bg-green-50 border-green-200', icon: <CheckCircle className="w-12 h-12 text-green-500" />, title: 'Welcome!', titleColor: 'text-green-700' },
    already: { bg: 'bg-yellow-50 border-yellow-200', icon: <AlertTriangle className="w-12 h-12 text-yellow-500" />, title: 'Already Checked In', titleColor: 'text-yellow-700' },
    error: { bg: 'bg-red-50 border-red-200', icon: <XCircle className="w-12 h-12 text-red-500" />, title: 'Invalid Code', titleColor: 'text-red-700' },
  };
  const c = configs[result.type];
  return (
    <div className={`rounded-2xl border-2 p-6 text-center ${c.bg}`}>
      <div className="flex justify-center mb-3">{c.icon}</div>
      <h3 className={`text-xl font-bold mb-2 ${c.titleColor}`}>{c.title}</h3>
      {result.data ? (
        <div className="space-y-1">
          <p className="text-2xl font-bold text-gray-900">{result.data.name}</p>
          {result.data.guestName && <p className="text-lg text-gray-600">& {result.data.guestName}</p>}
          <p className="text-sm text-gray-500">{result.data.eventName}</p>
          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${result.data.inviteType === 'DOUBLE' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
            {result.data.inviteType === 'DOUBLE' ? '2 Guests' : '1 Guest'}
          </span>
          {result.data.checkedInAt && <p className="text-xs text-gray-400 mt-2">Checked in at {new Date(result.data.checkedInAt).toLocaleTimeString()}</p>}
        </div>
      ) : (
        <p className="text-gray-600">{result.message}</p>
      )}
    </div>
  );
}

export default function Scanner() {
  const { user, logout } = useAuth();
  const [mode, setMode] = useState('camera');
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scannerReady, setScannerReady] = useState(false);
  const scannerRef = useRef(null);
  const cooldownRef = useRef(false);

  const successAudio = () => { try { const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.setValueAtTime(880, ctx.currentTime); g.gain.setValueAtTime(0.3, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3); o.start(); o.stop(ctx.currentTime + 0.3); } catch {} };
  const errorAudio = () => { try { const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.setValueAtTime(220, ctx.currentTime); o.type = 'sawtooth'; g.gain.setValueAtTime(0.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4); o.start(); o.stop(ctx.currentTime + 0.4); } catch {} };

  const processCode = async (codeOrData) => {
    if (cooldownRef.current) return;
    cooldownRef.current = true;
    setTimeout(() => { cooldownRef.current = false; }, 2000);

    setScanning(true);
    try {
      let payload = {};
      try { payload = { qrData: JSON.parse(codeOrData) }; } catch { payload = { code: codeOrData.toUpperCase() }; }
      if (user?.eventId) payload.eventId = user.eventId;

      const res = await verifyAPI.scan(payload);

      if (res.data.alreadyCheckedIn) {
        setResult({ type: RESULT_TYPES.ALREADY, data: res.data.data, message: res.data.message });
        errorAudio();
        toast('Already checked in', { icon: '⚠️' });
      } else {
        setResult({ type: RESULT_TYPES.SUCCESS, data: res.data.data });
        successAudio();
        toast.success('Check-in successful!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid code';
      setResult({ type: RESULT_TYPES.ERROR, message: msg });
      errorAudio();
      toast.error(msg);
    } finally {
      setScanning(false);
      setManualCode('');
    }
  };

  useEffect(() => {
    if (mode !== 'camera') return;
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 }, false);
    scanner.render(
      (data) => { if (!cooldownRef.current) processCode(data); },
      () => {}
    );
    scannerRef.current = scanner;
    setScannerReady(true);
    return () => { scanner.clear().catch(() => {}); setScannerReady(false); };
  }, [mode]);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800">
        <div className="flex items-center gap-2">
          <Radio className="w-5 h-5 text-blue-400" />
          <span className="text-white font-bold">InviteFlow Scanner</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-sm">{user?.name}</span>
          <button onClick={logout} className="text-xs text-gray-500 hover:text-gray-300">Sign out</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 py-6 max-w-md mx-auto w-full">
        <div className="flex bg-gray-800 rounded-xl p-1 mb-6 w-full">
          <button onClick={() => { setMode('camera'); setResult(null); }} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'camera' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>Camera</button>
          <button onClick={() => { setMode('manual'); setResult(null); }} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'manual' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>Manual Code</button>
        </div>

        {mode === 'camera' && (
          <div className="w-full mb-6">
            <div id="qr-reader" className="w-full rounded-2xl overflow-hidden" />
          </div>
        )}

        {mode === 'manual' && (
          <div className="w-full mb-6 space-y-3">
            <p className="text-gray-400 text-sm text-center">Enter the 8-character entry code</p>
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && manualCode.length >= 4 && processCode(manualCode)}
              placeholder="e.g. AB12CD34"
              className="w-full bg-gray-800 text-white text-2xl font-mono text-center tracking-widest px-4 py-4 rounded-xl border border-gray-600 focus:outline-none focus:border-blue-500"
              maxLength={8}
              autoFocus
            />
            <Button onClick={() => processCode(manualCode)} disabled={manualCode.length < 4 || scanning} loading={scanning} className="w-full justify-center" size="lg">
              Verify Code
            </Button>
          </div>
        )}

        {result && (
          <div className="w-full">
            <ResultCard result={result} />
            <button onClick={() => setResult(null)} className="mt-4 w-full text-center text-gray-400 hover:text-gray-200 text-sm">Scan next guest</button>
          </div>
        )}
      </div>
    </div>
  );
}
