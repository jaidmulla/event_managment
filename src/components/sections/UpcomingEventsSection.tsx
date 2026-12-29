import { Link } from "react-router-dom";
import { useData } from "../../context/DataContext";

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const button = {
  display: "inline-block", backgroundColor: "#F07816", color: "#fff", padding: "0.8rem 1.6rem",
  borderRadius: 999, fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", textDecoration: "none",
} as const;

export function UpcomingEventsSection() {
  const { events, eventFeed, resolveImage } = useData();
  const list = events.filter((event) => !event.isDemo);

  return (
    <section id="upcoming-events" style={{ background: "#FAF6F0", padding: "5rem 1.5rem" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", color: "#172128", fontWeight: 400, margin: "0 0 2rem" }}>
          Upcoming <em style={{ color: "#F07816" }}>Events</em>
        </h2>

        {list.length === 0 ? (
          <div style={{ background: "#fff", color: "#172128", borderRadius: 20, padding: "3rem 1.5rem", textAlign: "center" }}>
            <p style={{ marginBottom: "1.5rem" }}>
              {eventFeed === "loading" ? "Loading events…" : eventFeed === "error" ? "Events could not be loaded." : "No public upcoming events announced yet."}
            </p>
            <Link to="/contact" style={button}>Plan With Us →</Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: "1.5rem" }}>
            {list.map((event) => (
              <article key={event.id} style={{ background: "#fff", color: "#172128", borderRadius: 20, overflow: "hidden", boxShadow: "0 12px 32px rgba(23,33,40,0.08)" }}>
                <img src={resolveImage(event.coverMediaId)} alt={event.title} loading="lazy" style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />
                <div style={{ padding: "1.5rem" }}>
                  <p style={{ color: "#C4540A", fontWeight: 700, fontSize: "0.85rem", margin: 0 }}>
                    {formatDate(event.eventDate)} · {event.eventTime} IST
                  </p>
                  <h3 style={{ color: "#172128", margin: "0.5rem 0" }}>{event.title}</h3>
                  <p style={{ margin: "0 0 0.5rem" }}>{event.location}</p>
                  <p style={{ margin: "0 0 1.25rem", opacity: 0.75 }}>{event.summary}</p>
                  <Link to={`/contact?type=booking&event=${event.id}`} style={button}>Enquire →</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default UpcomingEventsSection;
