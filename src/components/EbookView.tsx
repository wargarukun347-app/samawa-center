import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Ebook = {
  id: string;
  title: string;
  description: string | null;
  author: string | null;
  cover_url: string | null;
  pdf_url: string;
  created_at: string;
};

type EbookViewProps = {
  onBack: () => void;
};

export default function EbookView({ onBack }: EbookViewProps) {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEbooks();
  }, []);

  async function loadEbooks() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("ebooks")
      .select(
        "id, title, description, author, cover_url, pdf_url, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      setError("Ebook belum dapat dimuat.");
      setEbooks([]);
    } else {
      setEbooks((data ?? []) as Ebook[]);
    }

    setLoading(false);
  }

  return (
    <div className="ebook-page">
      <div className="ebook-header">
        <div>
          <h2>📚 Ebook SAMAWA CENTER</h2>
          <p>
            Koleksi ebook dan bahan bacaan SAMAWA CENTER.
          </p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Kembali
        </button>
      </div>

      {loading && (
        <div className="ebook-state">
          <div className="ebook-state-icon">⏳</div>
          <p>Memuat koleksi ebook...</p>
        </div>
      )}

      {!loading && error && (
        <div className="ebook-state ebook-error">
          <div className="ebook-state-icon">⚠️</div>
          <p>{error}</p>

          <button
            type="button"
            className="retry-button"
            onClick={loadEbooks}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!loading && !error && ebooks.length === 0 && (
        <div className="ebook-state">
          <div className="ebook-state-icon">📚</div>
          <h3>Belum ada ebook</h3>
          <p>
            Koleksi ebook akan muncul di halaman ini setelah
            ditambahkan oleh admin.
          </p>
        </div>
      )}

      {!loading && !error && ebooks.length > 0 && (
        <div className="ebook-grid">
          {ebooks.map((ebook) => (
            <article className="ebook-card" key={ebook.id}>
              <div className="ebook-cover">
                {ebook.cover_url ? (
                  <img
                    src={ebook.cover_url}
                    alt={`Cover ${ebook.title}`}
                    loading="lazy"
                  />
                ) : (
                  <div className="ebook-cover-placeholder">
                    <span>📖</span>
                    <strong>EBOOK</strong>
                  </div>
                )}
              </div>

              <div className="ebook-card-body">
                <h3>{ebook.title}</h3>

                {ebook.author && (
                  <p className="ebook-author">
                    ✍️ {ebook.author}
                  </p>
                )}

                {ebook.description && (
                  <p className="ebook-description">
                    {ebook.description}
                  </p>
                )}

                <div className="ebook-actions">
                  <a
                    href={ebook.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ebook-read-button"
                  >
                    📖 Baca
                  </a>

                  <a
                    href={ebook.pdf_url}
                    download
                    className="ebook-download-button"
                  >
                    ⬇ Download
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
