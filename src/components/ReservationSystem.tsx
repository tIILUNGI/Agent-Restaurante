import React, { useState, useEffect } from 'react';
import { CalendarCheck, Phone, User, CheckCircle2, AlertCircle, Sparkles, UtensilsCrossed, Users, MapPin } from 'lucide-react';
import { Reservation } from '../types';

export const ReservationSystem: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [guestsCount, setGuestsCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchReservations = async () => {
    try {
      const res = await fetch('/api/db/reservations');
      const data = await res.json();
      if (Array.isArray(data)) {
        setReservations(data);
      }
    } catch (e) {
      console.error('Error fetching reservations:', e);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !date || !time) {
      setNotification({ type: 'error', message: 'Preencha todos os campos obrigatórios.' });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await fetch('/api/db/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          date,
          time,
          guestsCount,
          specialRequests
        })
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: `Reserva confirmada em Luanda! Código: ${data.reservation.id}` });
        setCustomerName('');
        setCustomerPhone('');
        setSpecialRequests('');
        await fetchReservations();
      } else {
        setNotification({ type: 'error', message: data.error || 'Erro ao realizar reserva.' });
      }
    } catch (err: any) {
      setNotification({ type: 'error', message: 'Erro ao se conectar ao banco de dados.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 text-stone-900 font-sans">
      
      {/* Header Banner */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#E05A00] text-xs font-mono font-bold mb-1 uppercase tracking-wider">
            <CalendarCheck className="w-4 h-4" />
            <span>Reservas de Mesas em Luanda 🇦🇴</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Agendamento de Mesas & Eventos - Pense Lógico Sabores</h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl font-sans">
            Faça sua reserva online no Restaurante & Supermercado Pense Lógico Sabores com confirmação imediata para Talatona, Miramar e Baixa de Luanda.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs text-stone-800 space-y-1 font-mono">
          <strong className="text-[#E05A00] block font-bold">📍 Unidades Pense Lógico Sabores:</strong>
          <p>• Talatona (Via AL16): 11h30 - 23h30</p>
          <p>• Miramar & Baixa: 12h00 - 23h00</p>
        </div>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-xl text-xs font-mono border flex items-center gap-2 font-semibold ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" /> : <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Form and List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Reservation Form */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E05A00]" />
            Nova Reserva de Mesa
          </h3>

          <form onSubmit={handleCreateReservation} className="space-y-4 text-xs font-mono">
            <div className="space-y-1">
              <label className="text-stone-700 font-bold">Nome do Cliente *</label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="Ex: Mateus Manuel Neto"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#E05A00] font-sans"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-stone-700 font-bold">Telefone / Unitel / Africell (+244) *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  placeholder="+244 923 000 111"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#E05A00] font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-stone-700 font-bold">Data *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-[#E05A00] font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-stone-700 font-bold">Horário *</label>
                <select
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-[#E05A00] font-sans"
                >
                  <option value="12:00">12:00 (Almoço de Mufete)</option>
                  <option value="13:30">13:30 (Almoço Executivo)</option>
                  <option value="19:30">19:30 (Jantar em Família)</option>
                  <option value="20:00">20:00 (Jantar)</option>
                  <option value="21:30">21:30 (Jantar Tardio)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-stone-700 font-bold">Número de Pessoas *</label>
              <div className="relative">
                <Users className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={guestsCount}
                  onChange={e => setGuestsCount(parseInt(e.target.value, 10))}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-stone-900 focus:outline-none focus:border-[#E05A00] font-sans"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-stone-700 font-bold">Observações e Preferências</label>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={e => setSpecialRequests(e.target.value)}
                placeholder="Ex: Mesa de varanda com vista para a Baixa de Luanda, fuba de milho sem sal, alergia a marisco..."
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#E05A00] font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#E05A00] hover:bg-[#c84e00] text-white font-extrabold py-3 rounded-xl transition-all shadow-sm disabled:opacity-50 text-xs uppercase tracking-wider font-mono"
            >
              {isSubmitting ? 'Confirmando...' : 'Confirmar Reserva em Luanda'}
            </button>
          </form>
        </div>

        {/* Active Reservations Table */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4 font-mono">
          <h3 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-[#E05A00]" />
            Reservas no Banco de Dados
          </h3>

          {reservations.length === 0 ? (
            <p className="text-xs text-stone-500">Nenhuma reserva cadastrada ainda.</p>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {reservations.map(res => (
                <div
                  key={res.id}
                  className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-2 text-xs text-stone-800"
                >
                  <div className="flex justify-between items-center border-b border-stone-200 pb-2">
                    <span className="font-extrabold text-[#E05A00] text-sm">{res.customerName}</span>
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      {res.status.toUpperCase()} ({res.id})
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-stone-600">
                    <p>📅 Data: <strong className="text-stone-900">{res.date}</strong></p>
                    <p>⏰ Horário: <strong className="text-stone-900">{res.time}</strong></p>
                    <p>👥 Pessoas: <strong className="text-stone-900">{res.guestsCount} convidados</strong></p>
                    <p>📞 Tel: <strong className="text-stone-900">{res.customerPhone}</strong></p>
                  </div>

                  {res.specialRequests && (
                    <div className="bg-amber-50 p-2 rounded-xl text-[11px] text-[#E05A00] border border-amber-200">
                      <strong>Obs:</strong> {res.specialRequests}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

