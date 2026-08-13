export default function formatPrice(price: string | number) {
    const value = typeof price === 'number' ? price.toFixed(2) : price.slice(0, price.indexOf('.') + 2);
    const [integer, decimal] = value.split('.');

    return integer.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + '.' + decimal + '$'
}