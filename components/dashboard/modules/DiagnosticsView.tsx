"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import {
    useCreateDiagnosticTestMutation,
    useGetDiagnosticTestsQuery,
    type TDiagnosticTest,
} from "@/redux/features/diagnostic/diagnosticApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { FilterBar } from "../shared/FilterBar";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { Modal } from "../shared/Modal";
import { Pagination } from "../shared/Pagination";
import { paginateArray } from "../shared/paginate";
import { formatCurrency } from "../shared/format";

export function DiagnosticsView() {
    const user = useAppSelector(currentUser);
    const canCreate =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "LAB_MANAGER";

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [page, setPage] = useState(1);
    const { data, isLoading, isError } = useGetDiagnosticTestsQuery({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category.trim() ? { category: category.trim() } : {}),
    });
    const [createTest, { isLoading: isCreating }] = useCreateDiagnosticTestMutation();

    const [modalOpen, setModalOpen] = useState(false);
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [testCategory, setTestCategory] = useState("");
    const [sampleType, setSampleType] = useState("");
    const [price, setPrice] = useState("500");
    const [turnaroundHours, setTurnaroundHours] = useState("24");
    const [formError, setFormError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);
        try {
            await createTest({
                code: code.trim().toUpperCase(),
                name: name.trim(),
                ...(testCategory.trim() ? { category: testCategory.trim() } : {}),
                ...(sampleType.trim() ? { sampleType: sampleType.trim() } : {}),
                price: Number(price),
                turnaroundHours: Number(turnaroundHours),
            }).unwrap();
            setFeedback(`Added diagnostic test "${name.trim()}".`);
            setModalOpen(false);
            setCode("");
            setName("");
            setTestCategory("");
            setSampleType("");
        } catch (err) {
            setFormError(parseApiError(err, "Unable to create diagnostic test.").message);
        }
    };

    const columns: DataColumn<TDiagnosticTest>[] = [
        {
            key: "code",
            header: "Code",
            cell: (row) => (
                <span className="font-mono text-[12.5px] font-medium text-foreground">
                    {row.code}
                </span>
            ),
        },
        {
            key: "name",
            header: "Test name",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.name}</p>
                    <p className="text-[12px] text-muted-foreground">{row.category || "General"}</p>
                </div>
            ),
        },
        {
            key: "sample",
            header: "Sample",
            cell: (row) => (
                <span className="text-muted-foreground">{row.sampleType || "—"}</span>
            ),
        },
        {
            key: "turnaround",
            header: "Turnaround",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">{row.turnaroundHours}h</span>
            ),
        },
        {
            key: "price",
            header: "Price",
            cell: (row) => <span className="tabular-nums">{formatCurrency(row.price)}</span>,
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Diagnostics"
                title="Test catalog"
                description="Browse laboratory tests, required sample types, pricing, and standard turnaround times."
                action={
                    canCreate && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError(null);
                                setModalOpen(true);
                            }}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Add test</span>
                        </button>
                    )
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && <FormAlert variant="error">Could not load diagnostic tests.</FormAlert>}

            <FilterBar
                search={search}
                onSearchChange={(val) => {
                    setSearch(val);
                    setPage(1);
                }}
                searchPlaceholder="Search by test name or code..."
            >
                <input
                    type="text"
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Category filter"
                    aria-label="Filter by category"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground placeholder:text-muted-foreground/70"
                />
            </FilterBar>

            {(() => {
                const paged = paginateArray(data?.data ?? [], page, 20);
                return (
                    <>
                        <DataTable
                            columns={columns}
                            data={paged.items}
                            rowKey={(row) => row.id}
                            loading={isLoading}
                            emptyMessage="No diagnostic tests found."
                        />
                        <Pagination meta={paged.meta} page={paged.page} onPageChange={setPage} />
                    </>
                );
            })()}

            <Modal
                open={modalOpen}
                title="Add diagnostic test"
                description="Add a new test to the shared lab catalog."
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="test-code" label="Test code" required placeholder="e.g. CBC" value={code} onChange={(e) => setCode(e.target.value)} />
                        <FormField id="test-cat" label="Category" placeholder="e.g. Hematology" value={testCategory} onChange={(e) => setTestCategory(e.target.value)} />
                    </div>
                    <FormField id="test-name" label="Test name" required placeholder="Complete Blood Count" value={name} onChange={(e) => setName(e.target.value)} />
                    <FormField id="test-sample" label="Sample type" placeholder="e.g. Blood (EDTA)" value={sampleType} onChange={(e) => setSampleType(e.target.value)} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="test-price" label="Price (৳)" type="number" required min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
                        <FormField id="test-tat" label="Turnaround (hours)" type="number" required min="1" max="720" value={turnaroundHours} onChange={(e) => setTurnaroundHours(e.target.value)} />
                    </div>
                    <AuthSubmitButton loading={isCreating} loadingText="Saving...">
                        Save test
                    </AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
