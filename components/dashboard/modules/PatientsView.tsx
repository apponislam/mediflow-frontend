"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser, type Gender } from "@/redux/features/auth/authSlice";
import {
    useCreatePatientMutation,
    useGetPatientsQuery,
    useUpdatePatientMutation,
    type TPatient,
} from "@/redux/features/patient/patientApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormField } from "@/components/auth/FormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { FilterBar } from "../shared/FilterBar";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { Pagination } from "../shared/Pagination";
import { Modal } from "../shared/Modal";
import { SelectField } from "../shared/SelectField";
import { formatDate } from "../shared/format";

export function PatientsView() {
    const user = useAppSelector(currentUser);
    const canEdit =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "RECEPTIONIST";

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError } = useGetPatientsQuery({
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
    });

    const [createPatient, { isLoading: isCreating }] = useCreatePatientMutation();
    const [updatePatient, { isLoading: isUpdating }] = useUpdatePatientMutation();

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<TPatient | null>(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [gender, setGender] = useState<Gender | "">("");
    const [bloodGroup, setBloodGroup] = useState("");
    const [allergies, setAllergies] = useState("");
    const [address, setAddress] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const openCreate = () => {
        setEditing(null);
        setName("");
        setPhone("");
        setEmail("");
        setGender("");
        setBloodGroup("");
        setAllergies("");
        setAddress("");
        setFormError(null);
        setModalOpen(true);
    };

    const openEdit = (patient: TPatient) => {
        setEditing(patient);
        setName(patient.name);
        setPhone(patient.phone);
        setEmail(patient.email ?? "");
        setGender(patient.gender ?? "");
        setBloodGroup(patient.bloodGroup ?? "");
        setAllergies(patient.allergies ?? "");
        setAddress(patient.address ?? "");
        setFormError(null);
        setModalOpen(true);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);
        setFeedback(null);

        const payload = {
            name: name.trim(),
            phone: phone.trim(),
            ...(email.trim() ? { email: email.trim().toLowerCase() } : {}),
            ...(gender ? { gender } : {}),
            ...(bloodGroup.trim() ? { bloodGroup: bloodGroup.trim() } : {}),
            ...(allergies.trim() ? { allergies: allergies.trim() } : {}),
            ...(address.trim() ? { address: address.trim() } : {}),
        };

        try {
            if (editing) {
                await updatePatient({ id: editing.id, data: payload }).unwrap();
                setFeedback(`Updated patient record ${editing.patientCode}.`);
            } else {
                const res = await createPatient(payload).unwrap();
                setFeedback(`Registered walk-in patient (${res.data.patientCode}).`);
            }
            setModalOpen(false);
        } catch (err) {
            setFormError(parseApiError(err, "Unable to save patient record.").message);
        }
    };

    const columns: DataColumn<TPatient>[] = [
        {
            key: "code",
            header: "Patient ID",
            cell: (row) => (
                <span className="font-mono text-[12.5px] font-medium tabular-nums text-foreground">
                    {row.patientCode}
                </span>
            ),
        },
        {
            key: "name",
            header: "Patient",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.name}</p>
                    <p className="text-[12px] text-muted-foreground">{row.email || "Walk-in"}</p>
                </div>
            ),
        },
        {
            key: "phone",
            header: "Phone",
            cell: (row) => <span className="tabular-nums">{row.phone || "—"}</span>,
        },
        {
            key: "meta",
            header: "Details",
            cell: (row) => (
                <span className="text-[12.5px] text-muted-foreground">
                    {[row.gender, row.bloodGroup].filter(Boolean).join(" · ") || "—"}
                </span>
            ),
        },
        {
            key: "createdAt",
            header: "Registered",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">
                    {formatDate(row.createdAt)}
                </span>
            ),
        },
        ...(canEdit
            ? [
                  {
                      key: "actions",
                      header: "Action",
                      className: "text-right",
                      cell: (row: TPatient) => (
                          <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-[12.5px] font-medium text-foreground hover:bg-muted"
                          >
                              Edit
                          </button>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Clinical"
                title="Patients"
                description="Unified cross-branch patient directory indexed by global MRN code."
                action={
                    canEdit && (
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="size-4" aria-hidden="true" />
                            <span>Register patient</span>
                        </button>
                    )
                }
            />

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {isError && <FormAlert variant="error">Could not load patients.</FormAlert>}

            <FilterBar
                search={search}
                onSearchChange={(val) => {
                    setSearch(val);
                    setPage(1);
                }}
                searchPlaceholder="Search by name, phone, email, or MRN..."
            />

            <DataTable
                columns={columns}
                data={data?.data ?? []}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage="No patients match your search."
            />

            <Pagination meta={data?.meta} page={page} onPageChange={setPage} />

            <Modal
                open={modalOpen}
                title={editing ? `Edit patient · ${editing.patientCode}` : "Register walk-in patient"}
                description="Generates a unified MediFlow patient ID usable across all branches."
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                    {formError && <FormAlert variant="error">{formError}</FormAlert>}
                    <FormField id="pat-name" label="Full name" required placeholder="Patient full name" value={name} onChange={(e) => setName(e.target.value)} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="pat-phone" label="Phone" required placeholder="+880 1XXX-XXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        <FormField id="pat-email" label="Email (optional)" type="email" placeholder="patient@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField id="pat-gender" label="Gender" value={gender} onChange={(e) => setGender(e.target.value as Gender | "")}>
                            <option value="">Unspecified</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                        </SelectField>
                        <FormField id="pat-blood" label="Blood group" placeholder="e.g. O+" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} />
                    </div>
                    <FormField id="pat-allergies" label="Allergies (optional)" placeholder="e.g. Penicillin" value={allergies} onChange={(e) => setAllergies(e.target.value)} />
                    <FormField id="pat-address" label="Address (optional)" placeholder="Street, area, city" value={address} onChange={(e) => setAddress(e.target.value)} />
                    <AuthSubmitButton loading={isCreating || isUpdating} loadingText="Saving...">
                        {editing ? "Save changes" : "Register patient"}
                    </AuthSubmitButton>
                </form>
            </Modal>
        </div>
    );
}
