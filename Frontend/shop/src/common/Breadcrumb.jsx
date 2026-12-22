import { Link, matchPath, useLocation, useParams } from "react-router-dom"
import { storefrontBreadcrumbRoutes } from "../utils/breadcrumbConfig"

const fallbackItems = [
  { label: "Home", to: "/" },
  { label: "Page not found" },
]

function Breadcrumb() {
  const location = useLocation()
  const params = useParams()
  const routeConfig = storefrontBreadcrumbRoutes.find(({ path }) =>
    matchPath({ path, end: true }, location.pathname),
  )

  if (routeConfig?.hidden) return null

  const routeItems = routeConfig
    ? [
        ...routeConfig.chain,
        {
          label:
            location.state?.breadcrumbLabel ||
            (typeof routeConfig.label === "function"
              ? routeConfig.label(params)
              : routeConfig.label),
        },
      ]
    : fallbackItems

  return (
    <div className="container shopus-breadcrumb-container">
      <nav className="shopus-breadcrumb blog-bradcrum" aria-label="Breadcrumb">
        <ol className="shopus-breadcrumb-list">
          {routeItems.map((item, index) => {
            const isCurrent = index === routeItems.length - 1
            return (
              <li className="shopus-breadcrumb-item" key={`${item.label}-${index}`}>
                {item.to && !isCurrent ? (
                  <Link to={item.to}>{item.label}</Link>
                ) : (
                  <span aria-current={isCurrent ? "page" : undefined}>{item.label}</span>
                )}
                {!isCurrent && (
                  <span className="shopus-breadcrumb-separator" aria-hidden="true">
                    /
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </div>
  )
}

export default Breadcrumb

