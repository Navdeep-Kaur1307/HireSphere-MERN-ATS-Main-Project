
import { useState } from "react";
import { Search, MapPin, X } from "lucide-react";

function SearchBar({
    onSearch,
    initialKeyword = "",
    initialLocation = "",
    placeholder = "Job title, company or keyword"
}) {
    const [keyword, setKeyword] = useState(initialKeyword);
    const [location, setLocation] = useState(initialLocation);

    const handleSubmit = (event) => {
        event.preventDefault();

        onSearch?.({
            keyword: keyword.trim(),
            location: location.trim()
        });
    };

    const handleClear = () => {
        setKeyword("");
        setLocation("");

        onSearch?.({
            keyword: "",
            location: ""
        });
    };

    return (
        <form className="search-bar" onSubmit={handleSubmit}>
            <div className="search-input-group">
                <Search size={20} />

                <input
                    type="text"
                    placeholder={placeholder}
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    aria-label="Search job title or company"
                />
            </div>

            <div className="search-input-group">
                <MapPin size={20} />

                <input
                    type="text"
                    placeholder="Location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    aria-label="Search job location"
                />
            </div>

            <button type="submit" className="search-submit-btn">
                <Search size={17} />
                Search Jobs
            </button>

            {(keyword || location) && (
                <button
                    type="button"
                    className="search-clear-btn"
                    onClick={handleClear}
                    aria-label="Clear search"
                    title="Clear search"
                >
                    <X size={18} />
                </button>
            )}
        </form>
    );
}

export default SearchBar;
