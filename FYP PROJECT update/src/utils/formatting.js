export const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value)
}

export const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date))
}

export const formatPercentage = (value) => {
  return `${(value * 100).toFixed(1)}%`
}

export const truncateText = (text, length = 50) => {
  return text.length > length ? text.substring(0, length) + "..." : text
}
