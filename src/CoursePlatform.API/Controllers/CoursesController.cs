using CoursePlatform.Application.DTOs;
using CoursePlatform.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoursePlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CoursesController : ControllerBase
{
    private readonly ICourseService _courseService;
    private readonly ICourseRepository _courseRepository;

    public CoursesController(
        ICourseService courseService,
        ICourseRepository courseRepository)
    {
        _courseService = courseService;
        _courseRepository = courseRepository;
    }

    // GET: api/courses
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CourseDto>>> GetAllCourses()
    {
        var courses = await _courseRepository.GetAllAsync();
        
        var courseDtos = courses.Select(c => new CourseDto
        {
            Id = c.Id,
            Title = c.Title,
            Status = c.Status,
            CreatedAt = c.CreatedAt,
            UpdatedAt = c.UpdatedAt
        });

        return Ok(courseDtos);
    }

    // GET: api/courses/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<CourseDto>> GetCourseById(Guid id)
    {
        var course = await _courseRepository.GetByIdAsync(id);

        if (course == null)
        {
            return NotFound(new { message = "Curso no encontrado" });
        }

        var courseDto = new CourseDto
        {
            Id = course.Id,
            Title = course.Title,
            Status = course.Status,
            CreatedAt = course.CreatedAt,
            UpdatedAt = course.UpdatedAt
        };

        return Ok(courseDto);
    }

    // GET: api/courses/{id}/with-lessons
    [HttpGet("{id}/with-lessons")]
    public async Task<ActionResult> GetCourseWithLessons(Guid id)
    {
        var course = await _courseRepository.GetCourseWithLessonsByIdAsync(id);

        if (course == null)
        {
            return NotFound(new { message = "Curso no encontrado" });
        }

        var response = new
        {
            Id = course.Id,
            Title = course.Title,
            Status = course.Status,
            CreatedAt = course.CreatedAt,
            UpdatedAt = course.UpdatedAt,
            Lessons = course.Lessons.Select(l => new LessonDto
            {
                Id = l.Id,
                CourseId = l.CourseId,
                Title = l.Title,
                Order = l.Order,
                CreatedAt = l.CreatedAt,
                UpdatedAt = l.UpdatedAt
            }).OrderBy(l => l.Order)
        };

        return Ok(response);
    }

    // GET: api/courses/{id}/summary (NUEVO)
    [HttpGet("{id}/summary")]
    public async Task<ActionResult<CourseSummaryDto>> GetCourseSummary(Guid id)
    {
        try
        {
            var summary = await _courseService.GetCourseSummaryAsync(id);
            return Ok(summary);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST: api/courses
    [HttpPost]
    public async Task<ActionResult<CourseDto>> CreateCourse([FromBody] CreateCourseDto createCourseDto)
    {
        try
        {
            var courseDto = await _courseService.CreateCourseAsync(createCourseDto);
            return CreatedAtAction(nameof(GetCourseById), new { id = courseDto.Id }, courseDto);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT: api/courses/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCourse(Guid id, [FromBody] UpdateCourseDto updateCourseDto)
    {
        try
        {
            await _courseService.UpdateCourseAsync(id, updateCourseDto);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST: api/courses/{id}/publish (NUEVO)
    [HttpPost("{id}/publish")]
    public async Task<ActionResult<CourseDto>> PublishCourse(Guid id)
    {
        try
        {
            var courseDto = await _courseService.PublishCourseAsync(id);
            return Ok(courseDto);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // DELETE: api/courses/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCourse(Guid id)
    {
        try
        {
            await _courseService.DeleteCourseAsync(id);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}