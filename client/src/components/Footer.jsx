import { OWNER_NAME } from '../config.js';

export default function Footer() {
  return (
    <footer className="made-by">
      Made with <span aria-label="love" role="img">❤️</span> by {OWNER_NAME}
    </footer>
  );
}
