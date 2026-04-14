import { useState, useEffect } from 'react'

function App() {
  const [employees, setEmployees] = useState([])
  const [allocations, setAllocations] = useState([])
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [selectedSeat, setSelectedSeat] = useState('')
  const [dateStr, setDateStr] = useState('')
  const [message, setMessage] = useState({ text: '', type: '' })
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('book') // 'book', 'admin'

  useEffect(() => {
    // Default to the next working day
    let tmrw = new Date()
    tmrw.setDate(tmrw.getDate() + 1)
    if (tmrw.getDay() === 6) tmrw.setDate(tmrw.getDate() + 2) // Skip sat
    if (tmrw.getDay() === 0) tmrw.setDate(tmrw.getDate() + 1) // Skip sun
    setDateStr(tmrw.toISOString().split('T')[0])
    
    fetchEmployees()
  }, [])

  useEffect(() => {
    if (dateStr) {
      fetchAllocations(dateStr)
    }
  }, [dateStr])

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees')
      const data = await res.json()
      setEmployees(data)
    } catch (err) {
      showMessage('Error connecting to backend: ' + err.message, 'error')
    }
  }

  const fetchAllocations = async (date) => {
    try {
      const res = await fetch(`/api/seats/daily-allocation?dateStr=${date}`)
      const data = await res.json()
      // Sort seats by number
      if(Array.isArray(data)) {
         data.sort((a,b) => a.seatNumber - b.seatNumber)
         setAllocations(data)
      }
    } catch (err) {
      showMessage('Error fetching grid: ' + err.message, 'error')
    }
  }

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    if(type === 'success') setTimeout(() => setMessage({ text: '', type: '' }), 4000)
  }

  const handleBook = async () => {
    if (!selectedEmployee || !selectedSeat || !dateStr) {
      showMessage('Please select an employee and a floater seat.', 'error')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/bookings/floater?employeeId=${selectedEmployee}&seatId=${selectedSeat}&dateStr=${dateStr}`, {
        method: 'POST'
      })
      const result = await res.text()
      if (result.includes("Successfully")) {
        showMessage(result, 'success')
        setSelectedSeat('')
        fetchAllocations(dateStr)
      } else {
        showMessage(result, 'error')
      }
    } catch (err) {
      showMessage('Booking error: ' + err.message, 'error')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-300 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 shadow-lg px-8 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tight">
            Nexus <span className="font-light text-slate-500">Desks</span>
          </h1>
        </div>
        
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button onClick={() => setActiveTab('book')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab==='book' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Booking</button>
          <button onClick={() => setActiveTab('admin')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab==='admin' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Admin View</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* Controls Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-xl">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Booking Parameters
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Simulate Employee</label>
                  <select 
                    value={selectedEmployee} 
                    onChange={e => setSelectedEmployee(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option value="" disabled>Select your identity...</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name} (Batch {e.batch})</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Date</label>
                  <input 
                    type="date" 
                    value={dateStr}
                    onChange={e => setDateStr(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Action Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50 shadow-xl relative overflow-hidden group hover:border-indigo-500/50 transition-all duration-300">
               <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <h3 className="text-white font-medium mb-2 relative z-10">Confirm Reservation</h3>
               <p className="text-sm text-slate-400 mb-6 relative z-10">Select an available green floater seat on the map, then confirm below.</p>
               
               <div className="flex justify-between items-center bg-slate-900/80 rounded-lg p-3 mb-6 relative z-10">
                 <span className="text-sm text-slate-400">Target Seat:</span>
                 <span className="font-mono text-indigo-400 font-bold">{selectedSeat ? `#${allocations.find(a=>a.seatId == selectedSeat)?.seatNumber}` : 'None'}</span>
               </div>

               <button 
                onClick={handleBook}
                disabled={loading || !selectedSeat || !selectedEmployee}
                className="w-full relative z-10 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:hover:scale-100 text-white font-semibold py-3.5 rounded-xl transition-all block text-center active:scale-[0.98] shadow-lg shadow-indigo-600/20"
              >
                {loading ? 'Reserving...' : 'Book Floater Seat'}
              </button>
            </div>

            {/* Notifications */}
            {message.text && (
              <div className={`p-4 rounded-xl border ${message.type === 'error' ? 'bg-rose-950/30 border-rose-900 text-rose-400' : 'bg-emerald-950/30 border-emerald-900 text-emerald-400'} animate-in fade-in slide-in-from-bottom-2`}>
                 <div className="flex items-start gap-3">
                   <div className="mt-0.5">
                     {message.type === 'error' ? '⚠️' : '✅'}
                   </div>
                   <p className="text-sm font-medium leading-relaxed">{message.text}</p>
                 </div>
              </div>
            )}
          </div>

          {/* Map Area */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="bg-slate-800/40 rounded-3xl p-8 border border-slate-700/50 shadow-2xl flex-1 backdrop-blur-sm">
               <div className="flex justify-between items-end mb-8 border-b border-slate-700/50 pb-6">
                 <div>
                   <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Live Floorplan</h2>
                   <p className="text-slate-400">Interactive capacity visibility for {dateStr}</p>
                 </div>
                 
                 {/* Legend */}
                 <div className="flex gap-4 text-xs font-medium bg-slate-900/60 px-5 py-3 rounded-full border border-slate-700/50">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div> Available</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-indigo-500/80"></div> Fixed Assigned</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-amber-500/80"></div> Booked (Floater)</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-rose-500/50 diagonal-stripes"></div> Blocked</div>
                 </div>
               </div>

               {allocations.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-[500px] text-slate-500">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-4"></div>
                   Loading floor map...
                 </div>
               ) : (
                 <div className="grid grid-cols-10 gap-x-3 gap-y-5">
                   {allocations.map((a) => {
                     let bgClass = "bg-slate-700";
                     let isClickable = false;
                     
                     if (a.status === 'AVAILABLE' && a.type === 'FLOATER') {
                        bgClass = "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.6)] hover:-translate-y-1 z-10";
                        isClickable = true;
                     } else if (a.status === 'ASSIGNED') {
                        bgClass = "bg-indigo-500/80 border border-indigo-400/30";
                     } else if (a.status === 'BOOKED') {
                        bgClass = "bg-amber-500/80 border border-amber-400/30";
                     } else if (a.status === 'BLOCKED' || a.status === 'HOLIDAY') {
                        bgClass = "bg-rose-500/30 border border-rose-500/40 opacity-70";
                     } else {
                        // Unassignable fixed seats (e.g. for the other batch that isn't coming)
                        bgClass = "bg-slate-800 border border-slate-700 text-slate-600";
                     }

                     const isSelected = selectedSeat == a.seatId;

                     return (
                       <div 
                         key={a.seatId}
                         onClick={() => isClickable && setSelectedSeat(a.seatId)}
                         className={`relative aspect-square rounded-xl flex items-center justify-center text-xs font-bold font-mono transition-all duration-300 group
                           ${bgClass} 
                           ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}
                           ${isSelected ? 'ring-4 ring-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-110 z-20' : ''}
                         `}
                         title={a.employeeName ? `Assigned to: ${a.employeeName}` : a.status}
                       >
                         {/* Optional subtle styling for floaters */}
                         {a.type === 'FLOATER' && <div className="absolute inset-1 rounded-lg border border-dashed border-white/20"></div>}
                         <span className="drop-shadow-md z-10">{a.seatNumber}</span>
                         
                         {/* Enhanced tooltip */}
                         {a.employeeName && (
                           <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-slate-900 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-slate-700">
                             {a.employeeName}
                             <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                           </div>
                         )}
                       </div>
                     )
                   })}
                 </div>
               )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
