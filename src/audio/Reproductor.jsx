export default function Reproductor ({ url }) {
    return (
        <>
            {url && <audio controls src={url}/>}
        </>
    );
}