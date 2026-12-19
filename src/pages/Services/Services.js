import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { LuBriefcase, LuChevronRight, LuPlus } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Sortable from "../../components/Sortable/Sortable";
import { deleteService, getServices, sortServices } from "../../data/services";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import ServiceForm from "./ServiceForm";
import "./Services.css";

function Services() {
  const { status, data, retry, refresh, setData } = useQuery(getServices);
  const { save } = useSave();
  const [picked, setPicked] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const panel = useRef(null);

  const services = data?.services || [];
  const service = picked === "new" ? null : services.find(({ id }) => id === picked) || services[0];

  const pick = (id) => {
    setPicked(id);
    if (window.matchMedia("(max-width: 1100px)").matches) {
      requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const sort = async (next) => {
    setData({ ...data, services: next });
    await save(() => sortServices(next), "New order saved");
    refresh();
  };

  const saved = async (id) => {
    await refresh();
    setPicked(id);
  };

  const remove = async () => {
    await deleteService(service.id);
    setPicked(null);
    refresh();
  };

  return (
    <>
      <PageHead title="Services" lead={data && `${services.length} ${services.length === 1 ? "service" : "services"}`}>
        <Button icon={LuPlus} onClick={() => pick("new")} disabled={status !== "ready"}>
          Add service
        </Button>
      </PageHead>

      {status === "loading" && <Waiting rows={4} height={78} />}
      {status === "error" && <Failed what="The services" retry={retry} />}
      {status === "ready" && !services.length && picked !== "new" && (
        <Notice icon={LuBriefcase} title="No services yet">
          <p>Add the first thing people can ask you for.</p>
        </Notice>
      )}
      {status === "ready" && (services.length > 0 || picked === "new") && (
        <div className="services">
          <Sortable items={services} name={({ name }) => name} className="service-names" onSort={sort}>
            {(item) => (
              <button
                type="button"
                className="service-name"
                aria-pressed={item.id === service?.id}
                onClick={() => pick(item.id)}
              >
                {item.id === service?.id && (
                  <motion.span layoutId="service" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                )}
                <b>{item.name}</b>
                <LuChevronRight aria-hidden="true" />
              </button>
            )}
          </Sortable>
          <div className="service-panel" ref={panel}>
            <ServiceForm
              key={service ? JSON.stringify(service) : "new"}
              services={services}
              categories={data.categories}
              service={service}
              onSaved={saved}
              onCancel={() => setPicked(null)}
              onDelete={() => setDeleting(true)}
            />
          </div>
        </div>
      )}

      {deleting && service && (
        <Confirm
          title={`Delete ${service.name}?`}
          action="Delete service"
          done={`${service.name} was deleted`}
          onConfirm={remove}
          onClose={() => setDeleting(false)}
        >
          <p>It will be removed from the website. Your projects stay. You can't undo this.</p>
        </Confirm>
      )}
    </>
  );
}

export default Services;
