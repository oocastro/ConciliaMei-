import { useCallback, useEffect, useState } from "react";
import {
    BadgeDollarSign,
    CheckCircle2,
    Clock3,
    Plus,
    Search,
    XCircle,
} from "lucide-react";

import {
    getCharges,
    createCharge,
    confirmChargePayment,
    cancelCharge,
} from "../../api/chargeApi";

const moeda = (valor) =>
    new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(Number(valor || 0));

const dataFormatada = (data) => {
    if (!data) return "—";
    return new Date(`${String(data).slice(0, 10)}T12:00:00`)
        .toLocaleDateString("pt-BR");
};

const statusLabel = {
    pending: "Pendente",
    paid: "Pago",
    cancelled: "Cancelado",
};

const statusClass = {
    pending: "bg-amber-500/10 text-amber-600",
    paid: "bg-emerald-500/10 text-emerald-600",
    cancelled: "bg-muted text-muted-foreground",
};

const initialForm = {
    payerName: "",
    payerTaxId: "",
    description: "",
    amount: "",
    dueDate: "",
};

export default function Cobrancas() {
    const [charges, setCharges] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });

    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionId, setActionId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const carregarCobrancas = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getCharges({
                page,
                limit: 10,
                status: status || undefined,
            });

            setCharges(response.data || []);
            setPagination(response.pagination || {
                page: 1,
                totalPages: 1,
                total: 0,
            });
        } catch (err) {
            setError(err.message || "Não foi possível carregar as cobranças.");
        } finally {
            setLoading(false);
        }
    }, [page, status]);

    useEffect(() => {
        Promise.resolve().then(() => carregarCobrancas());
    }, [carregarCobrancas]);

    function atualizarCampo(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function handleCreate(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await createCharge({
                payerName: form.payerName.trim(),
                payerTaxId: form.payerTaxId.trim() || undefined,
                description: form.description.trim(),
                amount: Number(form.amount),
                dueDate: form.dueDate,
            });

            setForm(initialForm);
            setShowForm(false);
            setPage(1);
            setSuccess("Cobrança cadastrada com sucesso.");

            if (page === 1) {
                await carregarCobrancas();
            }
        } catch (err) {
            setError(err.message || "Não foi possível cadastrar a cobrança.");
        } finally {
            setSaving(false);
        }
    }

    async function executarAcao(id, action) {
        const mensagem = action === "pay"
            ? "Confirma o pagamento desta cobrança?"
            : "Deseja cancelar esta cobrança?";

        if (!window.confirm(mensagem)) return;

        try {
            setActionId(id);
            setError("");
            setSuccess("");

            if (action === "pay") {
                await confirmChargePayment(id);
                setSuccess("Pagamento confirmado com sucesso.");
            } else {
                await cancelCharge(id);
                setSuccess("Cobrança cancelada.");
            }

            await carregarCobrancas();
        } catch (err) {
            setError(err.message || "Não foi possível atualizar a cobrança.");
        } finally {
            setActionId(null);
        }
    }

    const totalPendente = charges
        .filter((item) => item.status === "pending")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const totalPago = charges
        .filter((item) => item.status === "paid")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    return (
        <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-8">

                <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            Gestão financeira
                        </p>
                        <h1 className="mt-1 text-3xl font-bold text-foreground">
                            Cobranças
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            Organize valores a receber e acompanhe os pagamentos.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowForm((value) => !value);
                            setError("");
                            setSuccess("");
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    >
                        <Plus size={18} />
                        Nova cobrança
                    </button>
                </section>

                {error && (
                    <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {success && (
                    <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-600">
                        {success}
                    </div>
                )}

                {showForm && (
                    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
                        <h2 className="mb-5 text-lg font-semibold text-foreground">
                            Cadastrar cobrança
                        </h2>

                        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <label className="space-y-2 text-sm font-medium text-foreground">
                                Nome do pagador *
                                <input
                                    name="payerName"
                                    value={form.payerName}
                                    onChange={atualizarCampo}
                                    maxLength={255}
                                    required
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary"
                                    placeholder="Nome do cliente"
                                />
                            </label>

                            <label className="space-y-2 text-sm font-medium text-foreground">
                                CPF/CNPJ
                                <input
                                    name="payerTaxId"
                                    value={form.payerTaxId}
                                    onChange={atualizarCampo}
                                    maxLength={20}
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary"
                                    placeholder="Documento do pagador"
                                />
                            </label>

                            <label className="space-y-2 text-sm font-medium text-foreground md:col-span-2">
                                Descrição *
                                <input
                                    name="description"
                                    value={form.description}
                                    onChange={atualizarCampo}
                                    maxLength={255}
                                    required
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary"
                                    placeholder="Descrição da cobrança"
                                />
                            </label>

                            <label className="space-y-2 text-sm font-medium text-foreground">
                                Valor (R$) *
                                <input
                                    name="amount"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={form.amount}
                                    onChange={atualizarCampo}
                                    required
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary"
                                    placeholder="0,00"
                                />
                            </label>

                            <label className="space-y-2 text-sm font-medium text-foreground">
                                Vencimento *
                                <input
                                    name="dueDate"
                                    type="date"
                                    value={form.dueDate}
                                    onChange={atualizarCampo}
                                    required
                                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-normal outline-none focus:border-primary"
                                />
                            </label>

                            <div className="flex flex-wrap justify-end gap-3 md:col-span-2">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
                                >
                                    Fechar
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
                                >
                                    {saving ? "Salvando..." : "Cadastrar cobrança"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center gap-3 text-muted-foreground">
                            <BadgeDollarSign size={20} />
                            <span className="text-sm">Cobranças encontradas</span>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-foreground">
                            {pagination.total}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center gap-3 text-amber-600">
                            <Clock3 size={20} />
                            <span className="text-sm">Pendentes nesta página</span>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-foreground">
                            {moeda(totalPendente)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-5">
                        <div className="flex items-center gap-3 text-emerald-600">
                            <CheckCircle2 size={20} />
                            <span className="text-sm">Pagas nesta página</span>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-foreground">
                            {moeda(totalPago)}
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold text-foreground">
                                Histórico de cobranças
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Consulte e atualize suas cobranças.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Search size={18} className="text-muted-foreground" />
                            <select
                                value={status}
                                onChange={(event) => {
                                    setStatus(event.target.value);
                                    setPage(1);
                                }}
                                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                            >
                                <option value="">Todas as situações</option>
                                <option value="pending">Pendentes</option>
                                <option value="paid">Pagas</option>
                                <option value="cancelled">Canceladas</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-5 overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-border text-muted-foreground">
                                    <th className="px-3 py-3 font-medium">Pagador</th>
                                    <th className="px-3 py-3 font-medium">Descrição</th>
                                    <th className="px-3 py-3 font-medium">Vencimento</th>
                                    <th className="px-3 py-3 font-medium">Valor</th>
                                    <th className="px-3 py-3 font-medium">Situação</th>
                                    <th className="px-3 py-3 text-right font-medium">Ações</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-3 py-10 text-center text-muted-foreground">
                                            Carregando cobranças...
                                        </td>
                                    </tr>
                                ) : charges.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-3 py-10 text-center text-muted-foreground">
                                            Nenhuma cobrança encontrada.
                                        </td>
                                    </tr>
                                ) : charges.map((charge) => (
                                    <tr key={charge.id} className="text-foreground">
                                        <td className="px-3 py-4 font-medium">
                                            {charge.payerName}
                                            {charge.payerTaxId && (
                                                <span className="mt-1 block text-xs text-muted-foreground">
                                                    {charge.payerTaxId}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-4">{charge.description}</td>
                                        <td className="px-3 py-4">
                                            {dataFormatada(charge.dueDate)}
                                        </td>
                                        <td className="px-3 py-4 font-semibold">
                                            {moeda(charge.amount)}
                                        </td>
                                        <td className="px-3 py-4">
                                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClass[charge.status] || "bg-muted text-muted-foreground"}`}>
                                                {statusLabel[charge.status] || charge.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-4">
                                            {charge.status === "pending" ? (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        title="Confirmar pagamento"
                                                        disabled={actionId === charge.id}
                                                        onClick={() => executarAcao(charge.id, "pay")}
                                                        className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-500/10 disabled:opacity-50"
                                                    >
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Cancelar cobrança"
                                                        disabled={actionId === charge.id}
                                                        onClick={() => executarAcao(charge.id, "cancel")}
                                                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="block text-right text-xs text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                        <span className="text-sm text-muted-foreground">
                            Página {pagination.page || page} de {pagination.totalPages || 1}
                        </span>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={page <= 1 || loading}
                                onClick={() => setPage((current) => current - 1)}
                                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:opacity-40"
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={page >= (pagination.totalPages || 1) || loading}
                                onClick={() => setPage((current) => current + 1)}
                                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:opacity-40"
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
