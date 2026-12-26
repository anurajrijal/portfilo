// The channel's uploads playlist (the channel ID with "UC" changed to "UU"), so new videos appear by themselves.
const UPLOADS = 'UUkXdmPJxYpB0JiX1cqTs23Q';

export default function Videos() {
  return (
    <>
      <iframe
        title="Videos from THORK1LLER GAMING"
        src={'https://www.youtube-nocookie.com/embed/videoseries?list=' + UPLOADS}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded border border-line"
      />
      <p className="mt-2">
        <a href="https://www.youtube.com/@thor.killer" target="_blank" rel="noreferrer">
          Visit the channel on YouTube
        </a>
      </p>
    </>
  );
}
