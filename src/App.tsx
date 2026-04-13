import { useState, useCallback, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code2, 
  Share2, 
  Play, 
  ChevronRight, 
  Maximize2, 
  Minimize2,
  Download,
  Terminal,
  Cpu,
  Zap,
  Layers,
  Search,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { analyzeCode, GraphData, Node } from '@/src/services/gemini';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const SAMPLE_CODE = `class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  getProfile() {
    return \`\${this.name} (\${this.email})\`;
  }
}

class Admin extends User {
  constructor(name, email, role) {
    super(name, email);
    this.role = role;
  }

  deleteUser(user) {
    console.log(\`Deleting user: \${user.name}\`);
  }
}

function notifyUser(user, message) {
  const profile = user.getProfile();
  sendEmail(user.email, message);
}

function sendEmail(to, body) {
  // SMTP logic here
  console.log(\`Email sent to \${to}\`);
}

const john = new User("John", "john@example.com");
const boss = new Admin("Boss", "admin@system.com", "superadmin");

notifyUser(john, "Welcome!");
boss.deleteUser(john);`;

export default function App() {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const graphRef = useRef<any>(null);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setSelectedNode(null);
    try {
      const data = await analyzeCode(code);
      setGraphData(data);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#8b5cf6', '#ec4899']
      });
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(node);
    if (graphRef.current) {
      graphRef.current.centerAt(node.x, node.y, 1000);
      graphRef.current.zoom(2.5, 1000);
    }
  }, []);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'class': return '#3b82f6'; // Blue
      case 'function': return '#8b5cf6'; // Purple
      case 'variable': return '#ec4899'; // Pink
      case 'interface': return '#10b981'; // Green
      case 'module': return '#f59e0b'; // Amber
      default: return '#94a3b8';
    }
  };

  return (
    <TooltipProvider>
      <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/20">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                CodeGraph AI
              </h1>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Structural Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-zinc-800/50 rounded-full border border-zinc-700">
              <Zap className="w-3 h-3 text-yellow-500" />
              <span className="text-[10px] font-bold uppercase tracking-tighter text-zinc-400">Gemini 3.1 Pro Active</span>
            </div>
            <Button 
              onClick={handleAnalyze} 
              disabled={isAnalyzing}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 shadow-lg shadow-blue-600/20 transition-all active:scale-95"
            >
              {isAnalyzing ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Play className="w-4 h-4 fill-current" />
                  Analyze Structure
                </div>
              )}
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex overflow-hidden relative">
          {/* Left Panel: Code Editor */}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className={cn(
              "flex flex-col border-r border-zinc-800 bg-zinc-900/30 transition-all duration-500",
              isFullscreen ? "w-0 opacity-0 pointer-events-none" : "w-1/3"
            )}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-zinc-400" />
                <span className="text-sm font-semibold text-zinc-300">Source Code</span>
              </div>
              <Badge variant="outline" className="text-[10px] bg-zinc-800/50 border-zinc-700 text-zinc-400">
                Javascript / Typescript
              </Badge>
            </div>
            <ScrollArea className="flex-1 p-0">
              <Textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code here..."
                className="min-h-full w-full p-6 font-mono text-sm bg-transparent border-none focus-visible:ring-0 resize-none text-zinc-300 leading-relaxed"
                spellCheck={false}
              />
            </ScrollArea>
          </motion.div>

          {/* Right Panel: Graph Visualization */}
          <div className="flex-1 relative graph-container">
            {!graphData && !isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-12 text-center">
                <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800 shadow-2xl">
                  <Layers className="w-10 h-10 text-zinc-700" />
                </div>
                <h2 className="text-2xl font-bold text-zinc-300 mb-2">Ready to Visualize</h2>
                <p className="text-zinc-500 max-w-md leading-relaxed">
                  Paste your code in the editor and click "Analyze Structure" to generate an interactive structural graph using AI.
                </p>
                <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-lg">
                  {[
                    { icon: Search, label: "Discovery", desc: "Find hidden patterns" },
                    { icon: Share2, label: "Relations", desc: "Map dependencies" },
                    { icon: Terminal, label: "Logic", desc: "Trace call stacks" }
                  ].map((item, i) => (
                    <div key={i} className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50 flex flex-col items-center gap-2">
                      <item.icon className="w-5 h-5 text-blue-500" />
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-zinc-950/80 backdrop-blur-sm">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Cpu className="w-8 h-8 text-blue-400 animate-pulse" />
                  </div>
                </div>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 text-lg font-medium text-zinc-300"
                >
                  AI is mapping your code structure...
                </motion.p>
                <p className="text-sm text-zinc-500 mt-2">Parsing functions, classes, and dependencies</p>
              </div>
            )}

            {graphData && (
              <div className="w-full h-full">
                <ForceGraph2D
                  ref={graphRef}
                  graphData={graphData}
                  nodeLabel={(node: any) => `${node.label} (${node.type})`}
                  nodeColor={(node: any) => getNodeColor(node.type)}
                  nodeRelSize={8}
                  linkDirectionalArrowLength={6}
                  linkDirectionalArrowRelPos={1}
                  linkCurvature={0.25}
                  linkColor={() => '#3f3f46'}
                  linkWidth={1.5}
                  onNodeClick={handleNodeClick}
                  nodeCanvasObject={(node: any, ctx, globalScale) => {
                    const label = node.label;
                    const fontSize = 12 / globalScale;
                    ctx.font = `${fontSize}px Inter`;
                    const textWidth = ctx.measureText(label).width;
                    const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.5);

                    ctx.fillStyle = 'rgba(9, 9, 11, 0.8)';
                    ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);

                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = getNodeColor(node.type);
                    ctx.fillText(label, node.x, node.y);

                    node.__bckgDimensions = bckgDimensions;
                  }}
                  nodePointerAreaPaint={(node: any, color, ctx) => {
                    ctx.fillStyle = color;
                    const bckgDimensions = node.__bckgDimensions;
                    bckgDimensions && ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);
                  }}
                />
              </div>
            )}

            {/* Floating Controls */}
            <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-10">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Toggle Fullscreen Graph</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400"
                    onClick={() => {
                      if (graphRef.current) {
                        graphRef.current.zoomToFit(400);
                      }
                    }}
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Fit to Screen</TooltipContent>
              </Tooltip>
            </div>

            {/* Node Info Sidebar */}
            <AnimatePresence>
              {selectedNode && (
                <motion.div
                  initial={{ x: 300, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 300, opacity: 0 }}
                  className="absolute top-6 right-6 w-80 z-20"
                >
                  <Card className="bg-zinc-900/90 backdrop-blur-xl border-zinc-800 shadow-2xl overflow-hidden">
                    <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/30">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(selectedNode.type) }} />
                        <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Node Details</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-zinc-500 hover:text-white"
                        onClick={() => setSelectedNode(null)}
                      >
                        <Minimize2 className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-white mb-1">{selectedNode.label}</h3>
                      <Badge 
                        className="mb-4 uppercase text-[10px] tracking-tighter"
                        style={{ backgroundColor: `${getNodeColor(selectedNode.type)}20`, color: getNodeColor(selectedNode.type), border: `1px solid ${getNodeColor(selectedNode.type)}40` }}
                      >
                        {selectedNode.type}
                      </Badge>
                      
                      <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                        {selectedNode.description || "No description provided for this component."}
                      </p>

                      <Separator className="bg-zinc-800 mb-4" />
                      
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2">Connected To</span>
                          <div className="flex flex-wrap gap-2">
                            {graphData?.links
                              .filter(l => {
                                const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
                                return sourceId === selectedNode.id;
                              })
                              .map((link, i) => {
                                const targetId = typeof link.target === 'object' ? (link.target as any).id : link.target;
                                const targetNode = graphData.nodes.find(n => n.id === targetId);
                                return (
                                  <Badge key={i} variant="secondary" className="bg-zinc-800 text-zinc-300 border-zinc-700">
                                    {link.type}: {targetNode?.label || targetId}
                                  </Badge>
                                );
                              })}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 bg-zinc-950/50 border-t border-zinc-800">
                      <Button className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs gap-2">
                        <Download className="w-3 h-3" />
                        Export Component
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-2 border-t border-zinc-800 bg-zinc-900 flex items-center justify-between text-[10px] text-zinc-500 font-medium uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span>System Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Info className="w-3 h-3" />
              <span>Nodes: {graphData?.nodes.length || 0}</span>
            </div>
            <div className="flex items-center gap-2">
              <Share2 className="w-3 h-3" />
              <span>Links: {graphData?.links.length || 0}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Documentation</span>
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">API Status</span>
            <span className="text-zinc-700">v1.0.4-beta</span>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}

