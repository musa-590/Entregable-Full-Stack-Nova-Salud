import { useState, useCallback } from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({ onSearch, placeholder = 'Buscar...', debounceMs = 300 }) {
  const [value, setValue] = useState('');

  const handleChange = useCallback(
    (e) => {
      const val = e.target.value;
      setValue(val);
      const timer = setTimeout(() => onSearch(val), debounceMs);
      return () => clearTimeout(timer);
    },
    [onSearch, debounceMs]
  );

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="input-field pl-10 w-64"
      />
    </div>
  );
}
