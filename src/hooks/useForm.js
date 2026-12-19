import { useCallback, useState } from "react";

function useForm(start, validate) {
  const [initial, setInitial] = useState(start);
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});

  const set = useCallback((name, value) => {
    setValues((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: undefined }));
  }, []);

  const field = (name) => ({
    value: values[name] ?? "",
    error: errors[name],
    onChange: (event) => set(name, event.target.value),
  });

  const check = (form) => {
    const found = validate(values);
    const wrong = Object.keys(found).filter((name) => found[name]);
    setErrors(found);
    if (wrong.length) requestAnimationFrame(() => form?.querySelector("[aria-invalid=true]")?.focus());
    return !wrong.length;
  };

  const reset = useCallback((next) => {
    setInitial(next);
    setValues(next);
    setErrors({});
  }, []);

  return { values, errors, set, field, check, reset, changed: JSON.stringify(values) !== JSON.stringify(initial) };
}

export default useForm;
