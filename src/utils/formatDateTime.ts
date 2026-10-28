const formatDateTime = (date: Date): string => {
    return ((date as unknown) as string).slice(0, 10).replaceAll('-', '. ') + '. - ' + ((date as unknown) as string).slice(11).split('.')[0]
}

export default formatDateTime