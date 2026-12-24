export default function CardWrapper(props) {
  return (
    <section className={'card ' + (props.className ?? '')} aria-labelledby={props.headingId}>
      {props.children}
    </section>
  )
}
