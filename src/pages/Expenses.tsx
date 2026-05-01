import { useMemo, useState } from "react";
import { useExpenses, type Expense } from "@/context/ExpensesContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { ExpenseDialog } from "@/components/expenses/ExpenseDialog";
import { useDebounce } from "@/hooks/useDebounce";
import { Plus, Search, Pencil, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, Receipt } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

type SortKey = "date" | "amount";
type SortDir = "asc" | "desc";
const PAGE_SIZE = 8;

const Expenses = () => {
  const { expenses, deleteExpense } = useExpenses();
  const { format: fmt } = useCurrency();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [category, setCategory] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all"); // all | week | month | year
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => (category === "all" ? true : e.category === category))
      .filter((e) => {
        if (!debouncedSearch.trim()) return true;
        return e.title.toLowerCase().includes(debouncedSearch.toLowerCase());
      })
      .filter((e) => {
        if (dateRange === "all") return true;
        const d = new Date(e.date);
        const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        if (dateRange === "week") return diffDays <= 7;
        if (dateRange === "month") return diffDays <= 31;
        if (dateRange === "year") return diffDays <= 365;
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;
        if (sortKey === "amount") return (a.amount - b.amount) * dir;
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir;
      });
  }, [expenses, debouncedSearch, category, dateRange, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const onEdit = (e: Expense) => {
    setEditing(e);
    setDialogOpen(true);
  };

  const onAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingId) {
      try {
        await deleteExpense(deletingId);
        toast.success("Expense deleted");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not delete");
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-[1500px] mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Expenses</h1>
          <p className="mt-1 text-muted-foreground">
            {filtered.length} transactions · <span className="font-mono text-foreground">{fmt(total)}</span> total
          </p>
        </div>
        <Button onClick={onAdd} className="bg-gradient-primary shadow-elegant rounded-xl h-11 gap-2">
          <Plus className="h-4 w-4" />
          Add expense
        </Button>
      </div>

      {/* Filters */}
      <div className="mt-6 glass-card rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="h-10 rounded-xl pl-10"
            />
          </div>
          <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
            <SelectTrigger className="h-10 rounded-xl lg:w-44"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c.key} value={c.key}>{c.key}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={(v) => { setDateRange(v); setPage(1); }}>
            <SelectTrigger className="h-10 rounded-xl lg:w-40"><SelectValue placeholder="Date" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All time</SelectItem>
              <SelectItem value="week">Last 7 days</SelectItem>
              <SelectItem value="month">Last 30 days</SelectItem>
              <SelectItem value="year">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="mt-6 glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">
                  <button onClick={() => toggleSort("date")} className="inline-flex items-center gap-1 hover:text-foreground">
                    Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right font-medium">
                  <button onClick={() => toggleSort("amount")} className="inline-flex items-center gap-1 hover:text-foreground">
                    Amount <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center">
                    <div className="mx-auto flex max-w-xs flex-col items-center gap-3 text-muted-foreground">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
                        <Receipt className="h-5 w-5" />
                      </div>
                      <p className="text-sm">No expenses match your filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((e) => {
                  const cat = getCategory(e.category);
                  const Icon = cat.icon;
                  return (
                    <tr key={e.id} className="border-t border-border/60 transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-xl"
                            style={{ background: `hsl(${cat.color} / 0.15)`, color: `hsl(${cat.color})` }}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="font-medium">{e.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                          style={{ background: `hsl(${cat.color} / 0.12)`, color: `hsl(${cat.color})` }}
                        >
                          {cat.key}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{format(new Date(e.date), "MMM d, yyyy")}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">-{fmt(e.amount)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(e)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeletingId(e.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-4 py-3 text-sm">
            <p className="text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-lg" disabled={currentPage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" className="rounded-lg" disabled={currentPage === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <ExpenseDialog open={dialogOpen} onOpenChange={setDialogOpen} initial={editing} />

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Expenses;
