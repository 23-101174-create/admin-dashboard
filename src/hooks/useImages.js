import { useCallback, useEffect, useRef, useState } from "react";
import { removeUnused } from "../data/projects";
import { checkFile, imageTypes, removeFiles, uploadFile } from "../data/storage";

const sizeOf = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = reject;
    image.src = url;
  });

const withCover = (list) => (list.length && !list.some((image) => image.is_cover) ? [{ ...list[0], is_cover: true }, ...list.slice(1)] : list);

function useImages(start) {
  const [images, setImages] = useState(() => start.map((image) => ({ ...image, key: String(image.id) })));
  const [problems, setProblems] = useState([]);
  const uploads = useRef({});
  const fresh = useRef(new Set());
  const gone = useRef(new Set());

  const patch = useCallback((key, values) => {
    setImages((list) => list.map((image) => (image.key === key ? { ...image, ...values } : image)));
  }, []);

  useEffect(() => {
    const running = uploads.current;
    const unused = fresh.current;
    return () => {
      Object.values(running).forEach((upload) => upload.abort());
      removeFiles([...unused]).catch(() => {});
    };
  }, []);

  const upload = async (key, file, caption) => {
    const preview = URL.createObjectURL(file);
    const controller = new AbortController();
    uploads.current[key]?.abort();
    uploads.current[key] = controller;
    patch(key, { file, preview, progress: 0, failed: false });
    try {
      const size = await sizeOf(preview).catch(() => {
        throw new Error("broken");
      });
      const { url, path } = await uploadFile(
        file,
        "portfolio/projects",
        (progress) => patch(key, { progress }),
        controller.signal,
      );
      fresh.current.add(path);
      if (controller.signal.aborted) return;
      setImages((list) =>
        list.map((image) => {
          if (image.key !== key) return image;
          if (image.storage_path) gone.current.add(image.storage_path);
          return { ...image, ...size, image_url: url, storage_path: path, caption, file: null, progress: null };
        }),
      );
    } catch (error) {
      if (error.name === "AbortError") return;
      patch(key, { progress: null, failed: error.message === "broken" ? "This file is not a working image." : "It didn't upload." });
    } finally {
      if (uploads.current[key] === controller) delete uploads.current[key];
    }
  };

  const pick = (files) => {
    const wrong = files.map((file) => checkFile(file, imageTypes, "a PNG, JPG or WebP image")).filter(Boolean);
    setProblems(wrong);
    return files.filter((file) => !checkFile(file, imageTypes, "an image"));
  };

  const add = (fileList) => {
    const items = pick([...fileList]).map((file) => ({ key: crypto.randomUUID(), file, name: file.name, caption: "", is_cover: false }));
    setImages((list) => withCover([...list, ...items]));
    items.forEach(({ key, file }) => upload(key, file, ""));
  };

  const replace = (image, fileList) => {
    const [file] = pick([...fileList].slice(0, 1));
    if (file) upload(image.key, file, image.caption);
  };

  const remove = (image) => {
    uploads.current[image.key]?.abort();
    if (image.storage_path) gone.current.add(image.storage_path);
    setImages((list) => withCover(list.filter((other) => other.key !== image.key)));
  };

  const move = (from, to) => {
    setImages((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
  };

  const cover = (image) => setImages((list) => list.map((other) => ({ ...other, is_cover: other.key === image.key })));

  const keep = async () => {
    const unused = [...gone.current];
    fresh.current.clear();
    gone.current.clear();
    await removeUnused(unused).catch(() => {});
  };

  return {
    images,
    problems,
    uploading: images.some((image) => image.progress != null),
    failed: images.some((image) => image.failed),
    changed: JSON.stringify(images.map(({ key, caption, is_cover, image_url }) => [key, caption, is_cover, image_url])) !==
      JSON.stringify(start.map(({ id, caption, is_cover, image_url }) => [String(id), caption, is_cover, image_url])),
    add,
    replace,
    retry: (image) => upload(image.key, image.file, image.caption),
    remove,
    move,
    cover,
    caption: (image, caption) => patch(image.key, { caption }),
    keep,
  };
}

export default useImages;
