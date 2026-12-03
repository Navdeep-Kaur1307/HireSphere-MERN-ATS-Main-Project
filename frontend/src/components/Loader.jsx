
function Loader({ message = "Loading...", fullScreen = false }) {
    return (
        <div
            className={`loader-wrapper ${fullScreen ? "loader-fullscreen" : ""}`}
            role="status"
            aria-live="polite"
        >
            <div className="loader-spinner"></div>
            <p className="loader-message">{message}</p>
        </div>
    );
}

export default Loader;
