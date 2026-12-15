import Image from "next/image";
import { OFFICIAL_DISCOURSES_URL } from "@/lib/site-config";

export function DiscoursesInvitation() {
  return (
    <section
      className="discourses-invitation"
      aria-labelledby="discourses-invitation-title"
    >
      <Image
        src="/images/enpani-flute-peacock-feather.jpeg"
        alt=""
        width={1600}
        height={800}
        sizes="(max-width: 480px) 128px, 176px"
      />
      <h2 className="section-heading" id="discourses-invitation-title">
        Continue Your Spiritual Journey
      </h2>
      <p>
        Explore the rich collection of discourses and kalakshepams by Sri
        Velukkudi Krishnan Swami on Swami&apos;s official website.
      </p>
      <a
        className="audio-play-button discourses-invitation-link"
        href={OFFICIAL_DISCOURSES_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Explore More Discourses
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 16 18 6M10 6h8v8" />
        </svg>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </section>
  );
}
