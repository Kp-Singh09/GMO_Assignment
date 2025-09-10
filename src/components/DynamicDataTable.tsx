import React, { useState, useEffect, useRef } from 'react';
import type { DataTablePageEvent } from 'primereact/datatable';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';
import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import type { ArticApiRespons, TableArtwork, LazyTableState } from '../types/Interface';

interface DynamicDataTableProps {
    selectedArtworkIds: Set<number>;
    setSelectedArtworkIds: React.Dispatch<React.SetStateAction<Set<number>>>;
}

const DynamicDataTable: React.FC<DynamicDataTableProps> = ({ selectedArtworkIds, setSelectedArtworkIds }) => {
    const [artworks, setArtworks] = useState<TableArtwork[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [lazyParams, setLazyParams] = useState<LazyTableState>({
        first: 0,
        rows: 12,
        page: 0,
    });
    const toast = useRef<Toast>(null);
    const [numRowsToSelect, setNumRowsToSelect] = useState<number | null>(0);
    const op = useRef<OverlayPanel>(null);

    const fetchData = async (params: LazyTableState) => {
        setLoading(true);
        try {
            const apiPage = params.page + 1;
            const apiUrl = `https://api.artic.edu/api/v1/artworks?page=${apiPage}&limit=${params.rows}`;

            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`API call failed with status: ${response.status}`);
            }
            const apiData: ArticApiRespons = await response.json();

            const transformedArtworks: TableArtwork[] = apiData.data.map((artwork: any) => ({
                id: artwork.id,
                title: artwork.title || 'Untitled',
                place_of_origin: artwork.place_of_origin || 'Unknown',
                artist_display: artwork.artist_display || 'Unknown Artist',
                inscriptions: artwork.inscriptions || null,
                date_start: artwork.date_start,
                date_end: artwork.date_end,
            }));

            setArtworks(transformedArtworks);
            setTotalRecords(apiData.pagination.total);

        } catch (error) {
            if (toast.current) {
                toast.current.show({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Failed to fetch artworks: ${(error as Error).message}`,
                    life: 5000
                });
            }
            setArtworks([]);
            setTotalRecords(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(lazyParams);
    }, [lazyParams]);

    const onPage = (event: DataTablePageEvent) => {
        setLazyParams(prevParams => ({
            ...prevParams,
            first: event.first,
            rows: event.rows,
            page: typeof event.page === 'number' ? event.page : 0
        }));
    };

    const onSelectionChange = (e: { value: TableArtwork[] }) => {
        const newSelectedIds = new Set(selectedArtworkIds);
        const currentSelectionIds = new Set(e.value.map(item => item.id));

        artworks.forEach(artwork => {
            if (currentSelectionIds.has(artwork.id)) {
                newSelectedIds.add(artwork.id);
            } else {
                newSelectedIds.delete(artwork.id);
            }
        });
        setSelectedArtworkIds(newSelectedIds);
    };

    const getSelectedArtworksForPage = () => {
        return artworks.filter(artwork => selectedArtworkIds.has(artwork.id));
    };

    const handleBatchSelect = async () => {
        const count = numRowsToSelect || 0;
        if (count < 0) {
            if (toast.current) toast.current.show({ severity: 'warn', summary: 'Invalid Input', detail: 'Please enter a non-negative number.', life: 3000 });
            return;
        }
        if (count === 0) {
            setSelectedArtworkIds(new Set());
            if (toast.current) toast.current.show({ severity: 'info', summary: 'Cleared', detail: 'All selections cleared.', life: 3000 });
            op.current?.hide();
            setNumRowsToSelect(0);
            return;
        }
        if (count > totalRecords) {
            if (toast.current) toast.current.show({ severity: 'warn', summary: 'Too Many', detail: `You can only select up to ${totalRecords} artworks.`, life: 3000 });
            return;
        }
        setLoading(true);
        try {
            const newSelectedIds = new Set<number>();
            let fetchedCount = 0;
            let currentPage = 1;
            const itemsPerCall = 100;
            while (fetchedCount < count && currentPage <= Math.ceil(totalRecords / itemsPerCall)) {
                const apiUrl = `https://api.artic.edu/api/v1/artworks?page=${currentPage}&limit=${itemsPerCall}`;
                const response = await fetch(apiUrl);
                if (!response.ok) throw new Error(`API call failed during batch select on page ${currentPage}`);
                const apiData: ArticApiRespons = await response.json();
                for (const artwork of apiData.data) {
                    if (fetchedCount < count) {
                        newSelectedIds.add(artwork.id);
                        fetchedCount++;
                    } else break;
                }
                currentPage++;
            }
            setSelectedArtworkIds(newSelectedIds);
            if (toast.current) toast.current.show({ severity: 'success', summary: 'Rows Selected', detail: `${newSelectedIds.size} artwork(s) selected globally.`, life: 3000 });
        } catch (error) {
            if (toast.current) {
                toast.current.show({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Failed to select artworks: ${(error as Error).message}`,
                    life: 5000
                });
            }
        } finally {
            setLoading(false);
            op.current?.hide();
            setNumRowsToSelect(0);
        }
    };

    const footer = `Total records: ${totalRecords}`;

    const titleHeaderTemplate = () => (
        <div className="flex align-items-center justify-content-between gap-2">
            <span className="font-bold">Title</span>
            <Button
                type="button"
                icon="pi pi-chevron-down"
                className="p-button-text p-button-sm p-0 m-0"
                onClick={(e) => {
                    op.current?.toggle(e);
                    setNumRowsToSelect(0);
                }}
            />
        </div>
    );

    return (
        <div className="card">
            <Toast ref={toast} />
            <DataTable<TableArtwork[]>
                value={artworks}
                selection={getSelectedArtworksForPage()}
                onSelectionChange={onSelectionChange}
                dataKey="id"
                selectionMode="multiple"
                paginator
                rows={lazyParams.rows}
                totalRecords={totalRecords}
                lazy
                first={lazyParams.first}
                onPage={onPage}
                loading={loading}
                footer={footer}
                emptyMessage="No artworks found."
                className="p-datatable-gridlines p-datatable-striped"
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                <Column field="title" header={titleHeaderTemplate}></Column>
                <Column field="artist_display" header="Artist"></Column>
                <Column field="place_of_origin" header="Origin"></Column>
                <Column field="inscriptions" header="Inscriptions" body={(rowData: TableArtwork) => rowData.inscriptions ? rowData.inscriptions.substring(0, 50) + '...' : 'N/A'}></Column>
                <Column field="date_start" header="Start Date"></Column>
                <Column field="date_end" header="End Date"></Column>
            </DataTable>
            <OverlayPanel ref={op} showCloseIcon>
                <div className="flex flex-column gap-3 p-fluid">
                    <span className="font-medium text-lg">Select Rows (Globally)</span>
                    <InputNumber
                        id="numRowsToSelectOverlay"
                        value={numRowsToSelect}
                        // The prop name is corrected and the event 'e' is now properly typed.
                        onValueChange={(e: InputNumberValueChangeEvent) => setNumRowsToSelect(e.value ?? 0)}
                        mode="decimal"
                        min={0}
                        max={totalRecords}
                        showButtons
                        buttonLayout="stacked"
                        inputClassName="w-full"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleBatchSelect();
                            }
                        }}
                    />
                    <Button
                        label="Select"
                        icon="pi pi-check"
                        onClick={handleBatchSelect}
                        className="mt-2"
                    />
                    <Button
                        label="Clear All Selections"
                        icon="pi pi-times"
                        onClick={() => {
                            setSelectedArtworkIds(new Set());
                            op.current?.hide();
                            setNumRowsToSelect(0);
                            if (toast.current) toast.current.show({ severity: 'info', summary: 'Cleared', detail: 'All global selections cleared.', life: 3000 });
                        }}
                        className="p-button-danger p-button-text mt-1"
                    />
                </div>
            </OverlayPanel>
        </div>
    );
};

export default DynamicDataTable;