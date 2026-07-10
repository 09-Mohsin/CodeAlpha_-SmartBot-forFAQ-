import styles from './Message.module.css';

const BOT_AVATAR = '🤖';
const USER_AVATAR = '👤';

export default function Message({ msg }) {
  const isBot  = msg.role === 'bot';
  const isUser = msg.role === 'user';

  return (
    <div className={`${styles.row} ${isUser ? styles.userRow : styles.botRow}`}>
      {isBot && (
        <div className={styles.avatar} aria-hidden="true">
          {BOT_AVATAR}
        </div>
      )}

      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.botBubble}`}>
        {/* Category tag for bot messages */}
        {isBot && msg.category && (
          <span className={styles.categoryTag}>{msg.category}</span>
        )}

        <p className={styles.text}>{msg.text}</p>

        {/* Confidence badge */}
        {isBot && msg.confidence && (
          <div className={styles.meta}>
            <span className={`${styles.confidenceDot} ${styles[msg.confidence]}`} />
            <span className={styles.metaText}>
              {msg.confidence === 'high'   ? 'High confidence' :
               msg.confidence === 'medium' ? 'Good match' :
                                             'Best match found'}
            </span>
          </div>
        )}

        <span className={styles.time}>{msg.time}</span>
      </div>

      {isUser && (
        <div className={`${styles.avatar} ${styles.userAvatar}`} aria-hidden="true">
          {USER_AVATAR}
        </div>
      )}
    </div>
  );
}
