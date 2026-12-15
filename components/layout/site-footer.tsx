export function SiteFooter({ syncedAt }: { syncedAt?: string }) {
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
              Last updated:{" "}
              <time dateTime={syncedAt}>
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "Asia/Kolkata",
                }).format(new Date(syncedAt))}{" "}
                IST
              </time>
            </p>
          ) : null}
        </div>
        <div className="footer-notices">
          <p>
            <a
              className="footer-link"
              href={OFFICIAL_DISCOURSES_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Swami&apos;s Official Discourses Website
            </a>
          </p>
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
import { OFFICIAL_DISCOURSES_URL } from "@/lib/site-config";
