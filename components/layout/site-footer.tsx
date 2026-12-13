export function SiteFooter({
  syncedAt,
  syncWarning,
}: {
  syncedAt?: string;
  syncWarning?: string | null;
}) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer-mission">
          May these divine audios inspire us to know, love and live Dharma.
        </p>
        <div className="footer-divider" />
        <div className="footer-meta">
          <p>ENPANI · Digital Spiritual Library</p>
          {syncedAt ? (
            <p className="last-synced">
              Last synced:{" "}
              <time dateTime={syncedAt}>
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Kolkata",
                }).format(new Date(syncedAt))}{" "}
                IST
              </time>
            </p>
          ) : null}
          {syncWarning && (
            <p className="last-synced" role="status">
              {syncWarning}
            </p>
          )}
        </div>
        <div className="footer-notices">
          <p>
            Disclaimer: This is an independent, personal initiative, not
            officially affiliated with or endorsed by Velukkudi Discourses or
            its associated organisations.
          </p>
          <p>
            Suggestions &amp; Feedback:{" "}
            <a className="footer-link" href="mailto:enpanilibrary@gmail.com">
              enpanilibrary@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
