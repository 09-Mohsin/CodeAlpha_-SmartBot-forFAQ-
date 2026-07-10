import styles from './TypingIndicator.module.css';

export default function TypingIndicator() {
  return (
    <div className={styles.row}>
      <div className={styles.avatar} aria-hidden="true">🤖</div>
      <div className={styles.bubble} aria-label="Bot is typing">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    </div>
  );
}
