import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  FileText, 
  User, 
  Building2, 
  Settings, 
  Layout, 
  CreditCard,
  Briefcase,
  Users,
  Info,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  Sparkles,
  BookOpen,
  Code,
  Loader2,
  Truck,
  Coffee,
  Laptop,
  MapPin,
  Globe,
  Clock,
  Calendar
} from 'lucide-react';

const App = () => {
  const LOGOS_CLIENTES_URL = "https://lh3.googleusercontent.com/d/1WLXtVJISthUFNNoUIczndvVQiv4vwxB-";

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false); // Estado para o botão de PDF
  
  const [proposal, setProposal] = useState({
    id: `AO-${Math.floor(1000 + Math.random() * 9000)}`,
    type: 'treinamento', 
    modality: 'presencial', 
    workload: '', 
    durationDays: '', 
    date: new Date().toISOString().split('T')[0],
    validUntil: '7 dias após o recebimento', 
    company: {
      name: 'Alta Office',
      email: 'miqueias@altaoffice.com.br',
      phone: '66 96396190',
      address: 'Rondonópolis - MT',
    },
    client: {
      name: '',
      company: '',
      email: '',
      address: ''
    },
    title: 'PROPOSTA DE PRESTAÇÃO DE SERVIÇOS',
    aboutUs: 'A Alta Office é uma empresa focada em eficiência administrativa e soluções corporativas personalizadas. Atuamos com foco no agronegócio, logística e gestão, transformando processos em resultados sólidos para nossos parceiros.',
    pastClients: 'Sicoob, Bunge, TMG, Sanear, Nova Rota do Oeste, Bom Jesus, Fundação MT, Nutripura, Fribon, entre outros grandes players do mercado.',
    clientLogosUrl: LOGOS_CLIENTES_URL,
    
    trainingSyllabus: '', 
    developmentScope: '', 
    
    inclusions: {
      coffeeBreak: false,
      notebooks: false,
      licenses: true,
      trainingSpace: false,
      travel: false,
      accommodation: false,
      teacherFood: false
    },

    items: [
      { id: 1, description: 'Serviço Principal', quantity: 1, price: 0 }
    ],
    notes: 'Estamos à disposição para discutir detalhes técnicos e prazos específicos desta proposta.',
    terms: 'Condições: 50% na aprovação e o saldo em 30 dias. Boleto ou Transferência.',
    taxRate: 0,
    currency: 'R$'
  });

  const [activeTab, setActiveTab] = useState('info');

  const callAI = async (prompt) => {
    setIsGenerating(true);
    try {
      let openaiKey = window.localStorage.getItem('altaoffice_openai_key') || '';

      if (!openaiKey) {
        openaiKey = window.prompt('Cole sua chave da OpenAI para gerar o texto com IA:')?.trim() || '';

        if (openaiKey) {
          window.localStorage.setItem('altaoffice_openai_key', openaiKey);
        }
      }

      if (!openaiKey) {
        throw new Error('Chave da OpenAI nao informada.');
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { 
              role: 'system', 
              content: "Você é um especialista em propostas da Alta Office. Escreva de forma profissional e direta. REGRAS CRÍTICAS: Nunca utilize símbolos de formatação Markdown. Não use '#' para títulos. Não use '*' para negrito ou listas. Utilize apenas hífens (-) para marcar itens de listas e quebras de linha simples para separar parágrafos e secções." 
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData?.error?.message || `Erro HTTP ${response.status}`;
        throw new Error(errorMsg);
      }

      const result = await response.json();
      const text = result.choices?.[0]?.message?.content;

      if (!text) {
        throw new Error("A IA não retornou nenhum texto. Verifique o prompt.");
      }

      setIsGenerating(false);
      return text;
    } catch (error) {
      setIsGenerating(false);
      throw error;
    }
  };

  const handleAiGeneration = async () => {
    let prompt = "";
    if (proposal.type === 'treinamento') {
      prompt = `Crie uma ementa de treinamento profissional (${proposal.modality}) para o curso baseado nestas informações: ${proposal.trainingSyllabus}. Mencione que o curso tem ${proposal.workload} horas e duração de ${proposal.durationDays} dias. Organize por módulos e objetivos. Não use # nem *. Use hífens para listas.`;
    } else {
      prompt = `Crie uma descrição detalhada de escopo de desenvolvimento baseado neste comando: ${proposal.developmentScope}. Foque em entregáveis e metodologia. Não use # nem *. Use hífens para listas.`;
    }

    try {
      const generatedText = await callAI(prompt);
      const field = proposal.type === 'treinamento' ? 'trainingSyllabus' : 'developmentScope';
      handleInputChange('root', field, generatedText);
    } catch (error) {
      console.error("Erro na IA:", error);
      alert(`Erro ao gerar com IA: ${error.message}`);
    }
  };

  const subtotal = useMemo(() => {
    return proposal.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  }, [proposal.items]);

  const total = useMemo(() => subtotal + (subtotal * (proposal.taxRate / 100)), [subtotal, proposal.taxRate]);

  const handleInputChange = (section, field, value) => {
    if (section === 'root') {
      setProposal(prev => ({ ...prev, [field]: value }));
    } else if (section === 'inclusions') {
      setProposal(prev => ({
        ...prev,
        inclusions: { ...prev.inclusions, [field]: value }
      }));
    } else {
      setProposal(prev => ({
        ...prev,
        [section]: { ...prev[section], [field]: value }
      }));
    }
  };

  const handleItemChange = (id, field, value) => {
    setProposal(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === id ? { ...item, [field]: field === 'description' ? value : Number(value) } : item
      )
    }));
  };

  const addItem = () => {
    const newId = proposal.items.length > 0 ? Math.max(...proposal.items.map(i => i.id)) + 1 : 1;
    setProposal(prev => ({
      ...prev,
      items: [...prev.items, { id: newId, description: '', quantity: 1, price: 0 }]
    }));
  };

  const removeItem = (id) => {
    if (proposal.items.length === 1) return;
    setProposal(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const InclusionToggle = ({ label, field, icon: Icon }) => (
    <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold text-slate-700">{label}</span>
      </div>
      <button 
        onClick={() => handleInputChange('inclusions', field, !proposal.inclusions[field])}
        className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider transition-all ${proposal.inclusions[field] ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400'}`}
      >
        {proposal.inclusions[field] ? 'Incluso' : 'Não Incluso'}
      </button>
    </div>
  );

  // Função de exportação PDF - clona o conteúdo para um container isolado
  const handleExport = () => {
    setIsExporting(true);
    const element = document.getElementById('proposal-document');
    
    const generatePDF = () => {
      // Cria um container temporário isolado no body, fora do layout flex
      const tempContainer = document.createElement('div');
      tempContainer.id = 'pdf-temp-container';
      tempContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 794px;
        z-index: -9999;
        background: white;
        overflow: visible;
      `;
      
      // Clona o conteúdo do documento
      const clone = element.cloneNode(true);
      clone.classList.add('pdf-export-mode');
      // Remove classes que podem interferir no clone
      clone.style.cssText = `
        width: 794px !important;
        padding: 0 !important;
        margin: 0 !important;
        background: white !important;
      `;
      
      tempContainer.appendChild(clone);
      document.body.appendChild(tempContainer);

      const opt = {
        margin:       0,
        filename:     `Proposta_${proposal.client.company || 'Cliente'}_${proposal.id}.pdf`,
        image:        { type: 'jpeg', quality: 1 },
        html2canvas:  { 
          scale: 2, 
          useCORS: true, 
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794,
          width: 794,
          x: 0,
          y: 0
        },
        jsPDF:        { 
          unit: 'px', 
          format: [794, 1123], // Formato A4 rigoroso em pixéis (96 DPI)
          orientation: 'portrait',
          hotfixes: ['px_scaling']
        },
        pagebreak: { mode: ['css', 'legacy'] }
      };

      // Aguarda o navegador renderizar o clone
      setTimeout(() => {
        window.html2pdf().set(opt).from(clone).save().then(() => {
          document.body.removeChild(tempContainer);
          setIsExporting(false);
        }).catch(err => {
          console.error(err);
          document.body.removeChild(tempContainer);
          setIsExporting(false);
        });
      }, 500);
    };

    if (window.html2pdf) {
      generatePDF();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = generatePDF;
      script.onerror = () => {
        setIsExporting(false);
        alert("Erro ao carregar o gerador de PDF.");
      };
      document.head.appendChild(script);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Menu Lateral de Edição */}
      <div className="w-full md:w-[420px] bg-white border-r border-slate-200 overflow-y-auto h-screen p-6 print:hidden shadow-2xl z-20">
        <div className="flex items-center gap-3 mb-8 bg-slate-900 p-5 rounded-3xl shadow-lg">
          <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
            <FileText className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white leading-none">Alta Office</h1>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] mt-1">Painel Administrativo</p>
          </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
          {['info', 'content', 'items'].map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)} 
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all ${activeTab === tab ? 'bg-white shadow-md text-blue-700 scale-[1.02]' : 'text-slate-500'}`}
            >
              {tab === 'info' ? 'GERAL' : tab === 'content' ? 'CONTEÚDO' : 'VALORES'}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {activeTab === 'info' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
              <section className="p-5 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Layout className="w-3 h-3" /> Configuração de Prazo
                </h3>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 ml-1 uppercase tracking-widest">Validade da Proposta</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 7 dias após o recebimento" 
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold" 
                    value={proposal.validUntil} 
                    onChange={(e) => handleInputChange('root', 'validUntil', e.target.value)} 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button 
                    onClick={() => handleInputChange('root', 'type', 'treinamento')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-2xl border text-[10px] font-black transition-all ${proposal.type === 'treinamento' ? 'bg-blue-700 text-white border-blue-700 shadow-lg shadow-blue-100' : 'bg-white text-slate-500 border-slate-200'}`}
                  >
                    <BookOpen className="w-4 h-4" /> TREINAMENTO
                  </button>
                  <button 
                    onClick={() => handleInputChange('root', 'type', 'desenvolvimento')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-2xl border text-[10px] font-black transition-all ${proposal.type === 'desenvolvimento' ? 'bg-blue-700 text-white border-blue-700 shadow-lg shadow-blue-100' : 'bg-white text-slate-500 border-slate-200'}`}
                  >
                    <Code className="w-4 h-4" /> DESENVOLVIMENTO
                  </button>
                </div>

                {proposal.type === 'treinamento' && (
                  <div className="space-y-3">
                    <div className="flex bg-white p-1 rounded-xl border border-slate-200">
                      <button 
                        onClick={() => handleInputChange('root', 'modality', 'presencial')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[9px] font-black transition-all ${proposal.modality === 'presencial' ? 'bg-slate-900 text-white' : 'text-slate-400'}`}
                      >
                        <MapPin className="w-3 h-3" /> PRESENCIAL
                      </button>
                      <button 
                        onClick={() => handleInputChange('root', 'modality', 'online')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[9px] font-black transition-all ${proposal.modality === 'online' ? 'bg-slate-900 text-white' : 'text-slate-400'}`}
                      >
                        <Globe className="w-3 h-3" /> ONLINE
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 ml-1 uppercase tracking-widest">Carga Horária</label>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                          <input 
                            type="text" 
                            placeholder="Ex: 16h" 
                            className="w-full p-2.5 pl-8 bg-white border border-slate-200 rounded-xl text-xs font-bold" 
                            value={proposal.workload} 
                            onChange={(e) => handleInputChange('root', 'workload', e.target.value)} 
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 ml-1 uppercase tracking-widest">Duração (Dias)</label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                          <input 
                            type="text" 
                            placeholder="Ex: 2 dias" 
                            className="w-full p-2.5 pl-8 bg-white border border-slate-200 rounded-xl text-xs font-bold" 
                            value={proposal.durationDays} 
                            onChange={(e) => handleInputChange('root', 'durationDays', e.target.value)} 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <section className="p-5 border border-slate-100 rounded-3xl space-y-3">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <User className="w-3 h-3" /> Cliente
                </h3>
                <input type="text" placeholder="Nome do Cliente" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={proposal.client.name} onChange={(e) => handleInputChange('client', 'name', e.target.value)} />
                <input type="text" placeholder="Empresa do Cliente" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm" value={proposal.client.company} onChange={(e) => handleInputChange('client', 'company', e.target.value)} />
              </section>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
              <section className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    {proposal.type === 'treinamento' ? 'Ementa e Temas' : 'Escopo do Desenvolvimento'}
                  </h3>
                  <button 
                    disabled={isGenerating}
                    onClick={handleAiGeneration}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black hover:bg-indigo-700 disabled:opacity-50 shadow-md"
                  >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} 
                    GERAR COM IA
                  </button>
                </div>
                <textarea 
                  rows="10" 
                  className="w-full p-4 border border-slate-200 rounded-2xl text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none shadow-inner" 
                  placeholder={proposal.type === 'treinamento' ? "Descreva os temas desejados..." : "Descreva o projeto..."}
                  value={proposal.type === 'treinamento' ? proposal.trainingSyllabus : proposal.developmentScope} 
                  onChange={(e) => handleInputChange('root', proposal.type === 'treinamento' ? 'trainingSyllabus' : 'developmentScope', e.target.value)} 
                />
              </section>
              
              {proposal.type === 'treinamento' && (
                <section className="space-y-3 p-5 bg-slate-50 rounded-3xl border border-slate-100">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <Truck className="w-3 h-3" /> Logística
                  </h3>
                  <div className="grid gap-2">
                    <InclusionToggle label="Coffee Break" field="coffeeBreak" icon={Coffee} />
                    <InclusionToggle label="Notebooks" field="notebooks" icon={Laptop} />
                    <InclusionToggle label="Licenças" field="licenses" icon={Settings} />
                    <InclusionToggle label="Espaço Físico" field="trainingSpace" icon={MapPin} />
                    <InclusionToggle label="Deslocamento" field="travel" icon={Truck} />
                    <InclusionToggle label="Hospedagem" field="accommodation" icon={Briefcase} />
                    <InclusionToggle label="Alimentação" field="teacherFood" icon={Users} />
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'items' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Investimento</h3>
                <button onClick={addItem} className="p-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100"><Plus className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3">
                {proposal.items.map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 relative group">
                    <button onClick={() => removeItem(item.id)} className="absolute -top-2 -right-2 bg-white text-rose-500 p-1.5 border border-rose-100 rounded-full opacity-0 group-hover:opacity-100 shadow-sm transition-all"><Trash2 className="w-4 h-4" /></button>
                    <input type="text" placeholder="Serviço" className="w-full p-2 bg-white border border-slate-100 rounded-lg text-sm font-bold" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} />
                    <div className="flex gap-3">
                      <div className="w-20">
                        <label className="text-[9px] font-black text-slate-400 ml-1">QTD</label>
                        <input type="number" className="w-full p-2 bg-white border border-slate-100 rounded-lg text-xs font-bold" value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)} />
                      </div>
                      <div className="flex-1">
                        <label className="text-[9px] font-black text-slate-400 ml-1">VALOR UNIT.</label>
                        <input type="number" className="w-full p-2 bg-white border border-slate-100 rounded-lg text-xs font-bold" value={item.price} onChange={(e) => handleItemChange(item.id, 'price', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <section className="pt-4 space-y-3">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Condições de Pagamento</h3>
                <textarea rows="4" className="w-full p-4 border border-slate-200 rounded-2xl text-xs resize-none font-medium outline-none focus:ring-2 focus:ring-blue-500" value={proposal.terms} onChange={(e) => handleInputChange('root', 'terms', e.target.value)} />
              </section>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 pt-8 pb-4 bg-white border-t border-slate-50 mt-10">
          <button 
            onClick={handleExport} 
            disabled={isExporting}
            className="w-full py-4 bg-blue-700 text-white rounded-3xl font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-blue-200 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isExporting ? 'A GERAR PDF...' : 'EXPORTAR PDF'}
          </button>
        </div>
      </div>

      {/* Preview PDF */}
      <div className="flex-1 bg-slate-200/40 p-8 md:p-14 overflow-y-auto print:p-0 print:bg-white h-screen scroll-smooth">
        <div id="proposal-document" className="mx-auto flex flex-col items-center">
          
          {/* PÁGINA 1: CAPA */}
          <div className="bg-white shadow-2xl print:shadow-none min-h-[1123px] w-full max-w-[794px] p-20 flex flex-col justify-between mb-10 print:m-0 rounded-none page-break">
            <div className="flex justify-between items-start">
              <div className="w-20 h-20 bg-blue-700 rounded-3xl flex items-center justify-center text-white font-black text-2xl shadow-xl">AO</div>
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cód. {proposal.id}</div>
                <div className="text-[11px] font-black text-blue-700 uppercase">{new Date(proposal.date).toLocaleDateString('pt-BR')}</div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="w-24 h-2 bg-blue-700 rounded-full"></div>
              <h1 className="text-6xl font-black text-slate-900 leading-[1.05] tracking-tighter uppercase max-w-2xl">
                {proposal.title} <br/> 
                <span className="text-blue-700">| {proposal.type === 'treinamento' ? 'Treinamento Corporativo' : 'Desenvolvimento'}</span>
              </h1>
              
              <div className="flex gap-10 pt-16 border-t border-slate-100">
                <div className="flex-1">
                  <p className="text-[11px] font-black text-blue-700 uppercase tracking-widest mb-3 tracking-[0.2em]">Preparado para:</p>
                  <h2 className="text-3xl font-black text-slate-800 uppercase leading-none">{proposal.client.name || 'Cliente'}</h2>
                  <p className="text-xl font-bold text-slate-400 mt-2">{proposal.client.company || 'Empresa'}</p>
                </div>
                <div className="w-auto min-w-[200px] space-y-4">
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1 tracking-[0.2em]">Validade:</p>
                    <div className="text-sm font-black text-blue-700 uppercase italic">
                      {proposal.validUntil}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1 tracking-[0.2em]">Modalidade:</p>
                    <div className="flex items-center gap-2 text-base font-black text-slate-800 uppercase italic">
                      {proposal.type === 'treinamento' ? (
                        <>
                          {proposal.modality === 'presencial' ? <MapPin className="w-4 h-4 text-blue-700" /> : <Globe className="w-4 h-4 text-blue-700" />}
                          {proposal.modality}
                        </>
                      ) : 'Estratégico'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-16 border-t border-slate-900 flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-sm font-black text-slate-900">{proposal.company.name}</p>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{proposal.company.email} • {proposal.company.phone}</p>
              </div>
              <p className="text-[10px] font-black text-slate-200 uppercase tracking-[0.5em]">01</p>
            </div>
          </div>

          {/* PÁGINA 2: INSTITUCIONAL */}
          <div className="bg-white shadow-2xl print:shadow-none min-h-[1123px] w-full max-w-[794px] p-20 flex flex-col mb-10 print:m-0 rounded-none page-break">
            <div className="mb-14">
              <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-8 border-l-8 border-blue-700 pl-5 tracking-[0.2em]">Nossa Expertise</h3>
              <p className="text-xl text-slate-600 font-medium leading-relaxed text-justify">{proposal.aboutUs}</p>
            </div>

            {proposal.type === 'treinamento' && (
              <div className="flex-1">
                <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-8 border-l-8 border-blue-700 pl-5 tracking-[0.2em]">Parceiros de Sucesso</h3>
                <div className="bg-slate-50 p-12 rounded-[40px] border border-slate-100 flex items-center justify-center mb-8 shadow-inner">
                  <img src={proposal.clientLogosUrl} className="w-full h-auto max-h-[450px] object-contain mix-blend-multiply" alt="Logos Clientes" />
                </div>
                <p className="text-[11px] text-slate-400 font-black text-center tracking-[0.2em] uppercase italic">Referência no Agronegócio e Logística</p>
              </div>
            )}

            <div className="pt-10 border-t border-slate-100 flex justify-between">
              <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest italic">ALTA OFFICE CONSULTORIA</span>
              <p className="text-[10px] font-black text-slate-200 uppercase tracking-[0.5em]">02</p>
            </div>
          </div>

          {/* PÁGINA 3: CONTEÚDO TÉCNICO E LOGÍSTICA */}
          <div className="bg-white shadow-2xl print:shadow-none min-h-[1123px] w-full max-w-[794px] p-20 flex flex-col mb-10 print:m-0 rounded-none page-break">
            <div className="flex-1 space-y-12">
              <section>
                <div className="flex justify-between items-end mb-10 border-l-8 border-blue-700 pl-5">
                  <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest tracking-[0.2em]">
                    {proposal.type === 'treinamento' ? 'Estrutura do Curso' : 'Abordagem do Projeto'}
                  </h3>
                  {proposal.type === 'treinamento' && (proposal.workload || proposal.durationDays) && (
                    <div className="flex gap-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      {proposal.workload && <span>Carga Horária: <span className="text-slate-800">{proposal.workload}</span></span>}
                      {proposal.durationDays && <span>Duração: <span className="text-slate-800">{proposal.durationDays}</span></span>}
                    </div>
                  )}
                </div>
                <div className="text-[15px] text-slate-700 leading-relaxed whitespace-pre-wrap font-medium pl-8 border-l-2 border-slate-100">
                  {proposal.type === 'treinamento' 
                    ? (proposal.trainingSyllabus || "Aguardando definição dos temas...") 
                    : (proposal.developmentScope || "Aguardando comando do projeto...")}
                </div>
              </section>

              {proposal.type === 'treinamento' && (
                <section>
                  <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-8 border-l-8 border-blue-700 pl-5 tracking-[0.2em]">Infraestrutura e Logística</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(proposal.inclusions).map(([key, value]) => {
                      const labels = {
                        coffeeBreak: "Coffee Break",
                        notebooks: "Equipamentos (Notebooks)",
                        licenses: "Licenciamento",
                        trainingSpace: "Espaço Físico",
                        travel: "Logística de Viagem",
                        accommodation: "Hospedagem Docente",
                        teacherFood: "Alimentação Docente"
                      };
                      return (
                        <div key={key} className={`flex items-center justify-between p-4 rounded-2xl border ${value ? 'bg-blue-50/50 border-blue-100' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                          <span className="text-[11px] font-black text-slate-700 uppercase">{labels[key]}</span>
                          {value ? <CheckCircle2 className="w-5 h-5 text-blue-700" /> : <XCircle className="w-5 h-5 text-slate-300" />}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            <div className="pt-10 border-t border-slate-100 flex justify-between">
              <span className="text-[11px] font-black text-slate-400 italic">Alta Office Consultoria</span>
              <p className="text-[10px] font-black text-slate-200 uppercase tracking-[0.5em]">03</p>
            </div>
          </div>

          {/* PÁGINA 4: INVESTIMENTO */}
          <div className="bg-white shadow-2xl print:shadow-none min-h-[1123px] w-full max-w-[794px] p-20 flex flex-col print:m-0 rounded-none page-break">
            <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest mb-10 border-l-8 border-blue-700 pl-5 tracking-[0.2em]">Investimento</h3>
            
            <div className="flex-1">
              <div className="border-2 border-slate-900 rounded-[32px] overflow-hidden mb-10 shadow-lg">
                <table className="w-full text-left">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-6 px-8 text-[11px] font-black uppercase tracking-[0.2em]">Especificação</th>
                      <th className="py-6 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-center">Qtd</th>
                      <th className="py-6 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {proposal.items.map(item => (
                      <tr key={item.id}>
                        <td className="py-8 px-8 font-black text-slate-800 text-lg">{item.description}</td>
                        <td className="py-8 px-8 text-center text-lg font-bold text-slate-400 italic">{item.quantity}</td>
                        <td className="py-8 px-8 text-right font-black text-slate-900 text-xl">
                          {proposal.currency} {(item.quantity * item.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end mb-16">
                <div className="w-full max-w-[380px] bg-blue-700 p-8 rounded-[40px] text-white shadow-2xl shadow-blue-200">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/20">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Valor de Investimento</span>
                    <span className="text-sm font-bold opacity-90">{proposal.currency} {subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] leading-none">Total</span>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] leading-none">Geral</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black">{proposal.currency}</span>
                      <span className="text-5xl font-black leading-none tracking-tighter">
                        {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-10 bg-slate-50 border border-slate-100 rounded-[40px] mb-16">
                 <h4 className="text-[11px] font-black text-blue-700 uppercase mb-4 tracking-widest flex items-center gap-2"><CreditCard className="w-4 h-4" /> Condições de Contratação</h4>
                 <p className="text-[15px] font-bold text-slate-600 italic leading-relaxed">{proposal.terms}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-24 pt-10">
                <div className="text-center">
                  <div className="h-0.5 bg-slate-200 w-full mb-4"></div>
                  <p className="text-xs font-black text-slate-900 uppercase">Alta Office Consultoria</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">Assinatura do Responsável</p>
                </div>
                <div className="text-center">
                  <div className="h-0.5 bg-slate-200 w-full mb-4"></div>
                  <p className="text-xs font-black text-slate-900 uppercase">{proposal.client.name || 'Contratante'}</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">De Acordo do Cliente</p>
                </div>
              </div>
            </div>

            <div className="pt-10 border-t border-slate-100 flex justify-between">
              <span className="text-[11px] font-black text-slate-300 italic uppercase tracking-widest">Encerramento da Proposta</span>
              <p className="text-[10px] font-black text-slate-200 uppercase tracking-[0.5em]">04</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default App;
